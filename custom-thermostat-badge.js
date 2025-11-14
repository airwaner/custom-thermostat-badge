/**
 * Custom Thermostat Badge Card
 * 
 * Carte personnalisée Home Assistant pour afficher des thermostats sur un plan interactif.
 * Optimisée pour Versatile Thermostat, compatible avec d'autres thermostats climate.
 * 
 * @author AirWaner
 * @license MIT
 * @version 1.0.3
 */

class CustomThermostatBadge extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._unsubscribe = null;
    this._animationFrameId = null;
    this._animationStartTime = null;
    this._currentHaloIntensity = 1.0; // Intensité actuelle du halo (0-1)
  }

  /**
   * Configuration par défaut de la carte
   */
  static getStubConfig() {
    return {
      entity: 'climate.thermostat',
      shape: 'rectangle',
      size: 70,
      show_current_temp: true,
      show_target_temp: false,
      show_preset: false,
      show_name: false,
      halo_enabled: true,
      halo_layers: 2,
      animation_enabled: true,
      animation_based_on_power: true,
      debug: false
    };
  }

  /**
   * Définit la configuration de la carte
   */
  setConfig(config) {
    if (!config.entity) {
      throw new Error('Vous devez définir une entité "entity"');
    }
    
    if (!config.entity.startsWith('climate.')) {
      throw new Error('L\'entité doit être de type climate.*');
    }

    // Configuration avec valeurs par défaut
    this.config = {
      ...CustomThermostatBadge.getStubConfig(),
      ...config
    };

    this._updateComplete();
  }

  /**
   * Appelé quand hass est mis à jour
   */
  set hass(hass) {
    const oldHass = this._hass;
    this._hass = hass;

    // Première initialisation
    if (!oldHass) {
      this._subscribeToEntity();
    }

    // Mise à jour de l'état de l'entité
    const entity = hass.states[this.config.entity];
    if (entity && entity !== this._entityState) {
      this._entityState = entity;
      this._updateComplete();
      this._updateAnimation();
    }
  }

  /**
   * Abonnement aux changements d'état de l'entité
   */
  _subscribeToEntity() {
    if (!this._hass || !this.config.entity) return;

    // Abonnement natif HA pour rafraîchissement temps réel
    if (this._hass.connection && this._hass.connection.subscribeEvents) {
      this._unsubscribe = this._hass.connection.subscribeEvents(
        (event) => {
          if (event.data.entity_id === this.config.entity) {
            this._entityState = event.data.new_state;
            this._updateComplete();
            this._updateAnimation();
          }
        },
        'state_changed'
      );
    }
  }

  /**
   * Désabonnement lors de la destruction du composant
   */
  disconnectedCallback() {
    if (this._unsubscribe) {
      this._unsubscribe();
      this._unsubscribe = null;
    }
    this._stopAnimation();
  }

  /**
   * Mise à jour complète du rendu
   */
  _updateComplete() {
    if (!this._entityState || !this.shadowRoot) return;
    this._render();
  }

  // ====================================================================
  // GETTERS - Récupération des attributs du thermostat
  // ====================================================================

  get _preset() {
    return this._entityState?.attributes?.preset_mode || 'none';
  }

  get _isActive() {
    return this._entityState?.attributes?.is_device_active || false;
  }

  get _onPercent() {
    let percent = parseFloat(this._entityState?.attributes?.on_percent);
    if (isNaN(percent)) return 0;
    
    // Si on_percent est en décimal (0-1) au lieu de pourcentage (0-100), on convertit
    if (percent > 0 && percent <= 1) {
      percent = percent * 100;
    }
    
    return percent;
  }

  get _hvacMode() {
    return this._entityState?.state || 'off';
  }

  get _hvacAction() {
    return this._entityState?.attributes?.hvac_action || 'idle';
  }

  get _currentTemp() {
    return this._entityState?.attributes?.current_temperature;
  }

  get _targetTemp() {
    return this._entityState?.attributes?.temperature;
  }

  get _devicePower() {
    return this._entityState?.attributes?.device_power || 0;
  }

  get _friendlyName() {
    return this._entityState?.attributes?.friendly_name || '';
  }

  // ====================================================================
  // COULEURS - Système de couleurs par preset et état
  // ====================================================================

  /**
   * Palette de couleurs par défaut
   */
  _getDefaultColors() {
    return {
      off: '#323232',
      frost: { 
        idle: '#6496FF', 
        low: '#6496FF', 
        high: '#4080FF' 
      },
      eco: { 
        idle: '#64C864', 
        low: '#64C864', 
        high: '#50B050' 
      },
      none: { 
        idle: '#FFFA64', 
        low: '#FFFA64', 
        high: '#FFE632' 
      },
      comfort: { 
        idle: '#ffbb00ff', 
        low: '#ffa600ff', 
        high: '#ff8800ff' 
      },
      boost: { 
        idle: '#ff3c00ff', 
        low: '#ff0000ff', 
        high: '#df0000ff' 
      }
    };
  }

  /**
   * Calcule la couleur selon le preset et l'état de chauffe
   */
  _computeColor() {
    const colors = this.config.colors || this._getDefaultColors();
    const preset = this._preset;
    const percent = this._onPercent;
    const isActive = this._isActive;
    
    // Thermostat éteint
    if (this._hvacMode === 'off') {
      return colors.off;
    }
    
    // Récupération des couleurs du preset
    const presetColors = colors[preset] || colors.none;
    
    // Si c'est juste une couleur (pas d'objet idle/low/high)
    if (typeof presetColors === 'string') {
      return presetColors;
    }
    
    // Gestion des états idle/low/high
    if (!isActive || percent === 0) {
      return presetColors.idle;
    }
    
    if (percent < 50) {
      return presetColors.low;
    }
    
    return presetColors.high;
  }

  // ====================================================================
  // HALOS - Gestion des drop-shadows lumineux
  // ====================================================================

  /**
   * Calcule les drop-shadows pour le halo
   * @param {number} intensityMultiplier - Multiplicateur d'intensité pour l'animation (0.7-1.0)
   */
  _computeHaloStyle(intensityMultiplier = 1.0) {
    if (!this.config.halo_enabled) {
      return '';
    }

    const percent = this._onPercent;
    const isActive = this._isActive;

    // Pas de halo si éteint
    if (this._hvacMode === 'off') {
      return '';
    }

    // PAS DE HALO si le thermostat n'est pas actif OU si on_percent = 0
    if (!isActive || percent === 0) {
      return '';
    }

    const color = this._computeColor();
    const layers = this.config.halo_layers || 2;

    // Intensité du halo selon le pourcentage de chauffe
    let baseIntensity = 0.7; // Chauffe faible par défaut
    if (percent >= 50) {
      baseIntensity = 0.9; // Chauffe forte
    }

    // Application du multiplicateur d'animation (effet respiratoire)
    const intensity = baseIntensity * intensityMultiplier;

    // Conversion couleur hex vers rgba
    const rgba = this._hexToRgba(color, intensity);
    
    // Génération des layers de drop-shadow avec blur variable pour effet respiratoire
    const shadows = [];
    for (let i = 1; i <= layers; i++) {
      const baseBlur = 8 + (i * 6); // 14px, 20px, 26px...
      // Le blur varie aussi avec l'animation (80% à 120% du blur de base)
      const blur = baseBlur * (0.8 + (intensityMultiplier * 0.4));
      shadows.push(`drop-shadow(0 0 ${blur.toFixed(1)}px ${rgba})`);
    }

    return `filter: ${shadows.join(' ')};`;
  }

  /**
   * Convertit une couleur hex en rgba
   */
  _hexToRgba(hex, alpha = 1) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // ====================================================================
  // ANIMATIONS - Pulsation proportionnelle à on_percent
  // ====================================================================

  /**
   * Met à jour l'animation selon l'état
   */
  _updateAnimation() {
    if (!this.config.animation_enabled) {
      this._stopAnimation();
      return;
    }

    const shouldAnimate = this._hvacMode !== 'off' && 
                          this._isActive && 
                          this._onPercent > 0;

    // Debug: afficher l'état pour comprendre
    if (this.config.debug) {
      console.log('[Animation]', {
        hvacMode: this._hvacMode,
        isActive: this._isActive,
        onPercent: this._onPercent,  // Déjà converti en %
        onPercentRaw: this._entityState?.attributes?.on_percent,  // Valeur brute
        shouldAnimate: shouldAnimate,
        isAnimating: !!this._animationFrameId,
        cycleDuration: shouldAnimate ? `${(100 / Math.max(this._onPercent, 1)).toFixed(1)}s` : 'N/A'
      });
    }

    if (shouldAnimate && !this._animationFrameId) {
      this._startAnimation();
    } else if (!shouldAnimate && this._animationFrameId) {
      this._stopAnimation();
    }
  }

  /**
   * Démarre l'animation de pulsation
   */
  _startAnimation() {
    this._animationStartTime = Date.now();
    this._animate();
  }

  /**
   * Arrête l'animation
   */
  _stopAnimation() {
    if (this._animationFrameId) {
      cancelAnimationFrame(this._animationFrameId);
      this._animationFrameId = null;
      this._animationStartTime = null;
      
      // Réinitialise le halo à son état de base (recalcul complet)
      this._updateComplete();
    }
  }

  /**
   * Boucle d'animation (requestAnimationFrame)
   * Anime l'intensité ET le blur du halo en mode "respiration"
   */
  _animate() {
    if (!this._animationStartTime || !this.shadowRoot) return;

    const badge = this.shadowRoot.querySelector('.badge');
    if (!badge) {
      // Si l'élément n'existe pas encore, réessayer au prochain frame
      this._animationFrameId = requestAnimationFrame(() => this._animate());
      return;
    }

    // Calcul de la durée du cycle selon on_percent
    // 100% = 1s, 50% = 2s, 37% = 2.7s, 10% = 10s
    const cycleDuration = (100 / Math.max(this._onPercent, 1)) * 1000;
    
    // Position dans le cycle (0 à 1)
    const elapsed = Date.now() - this._animationStartTime;
    const position = (elapsed % cycleDuration) / cycleDuration;
    
    // Courbe sinusoïdale pour pulsation douce du halo
    // Multiplicateur varie entre 0.7 et 1.0 (respiration du halo)
    const intensityMultiplier = 0.85 + (Math.sin(position * Math.PI * 2) * 0.15);
    
    // Recalcul complet du halo avec intensité ET blur animés
    const color = this._computeColor();
    const percent = this._onPercent;
    const layers = this.config.halo_layers || 2;
    
    // Intensité de base selon le pourcentage de chauffe
    let baseIntensity = 0.7;
    if (percent >= 50) {
      baseIntensity = 0.9;
    }
    
    // Application du multiplicateur d'animation
    const intensity = baseIntensity * intensityMultiplier;
    const rgba = this._hexToRgba(color, intensity);
    
    // Génération des drop-shadows animés avec BLUR variable
    const shadows = [];
    for (let i = 1; i <= layers; i++) {
      const baseBlur = 8 + (i * 6); // 14px, 20px, 26px...
      // Le blur varie aussi (80% à 120% du blur de base)
      const blur = baseBlur * (0.8 + (intensityMultiplier * 0.4));
      shadows.push(`drop-shadow(0 0 ${blur.toFixed(1)}px ${rgba})`);
    }
    
    // Application directe du nouveau filtre avec transition CSS
    badge.style.filter = shadows.join(' ');

    // Continue l'animation
    this._animationFrameId = requestAnimationFrame(() => this._animate());
  }

  // ====================================================================
  // RENDU - Génération du HTML/CSS
  // ====================================================================

  /**
   * Rendu principal de la carte
   */
  _render() {
    const color = this._computeColor();
    const haloStyle = this._computeHaloStyle();
    const size = this.config.size || 70;
    const isOff = this._hvacMode === 'off';

    // Construction du HTML avec les valeurs calculées
    const temperaturesHtml = this._renderTemperatures();
    const presetHtml = this._renderPreset();
    const roomNameHtml = this._renderRoomName();

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
        }

        .badge-container {
          position: relative;
          width: ${size}px;
          height: ${size}px;
          cursor: pointer;
          user-select: none;
        }

        .badge {
          width: 100%;
          height: 100%;
          background-color: ${color};
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          transition: background-color 0.3s ease;
          ${haloStyle}
          box-sizing: border-box;
          padding: 4px;
        }

        .badge.off {
          filter: grayscale(100%) brightness(60%);
        }

        .temperature-display {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          color: white;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
          font-family: var(--ha-card-font-family, inherit);
        }

        .current-temp {
          font-size: ${Math.floor(size * 0.28)}px;
          font-weight: 600;
          line-height: 1;
        }

        .target-temp {
          font-size: ${Math.floor(size * 0.18)}px;
          font-weight: 400;
          opacity: 0.9;
          line-height: 1;
        }

        .preset-name {
          font-size: ${Math.floor(size * 0.14)}px;
          font-weight: 500;
          opacity: 0.85;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .room-name {
          position: absolute;
          bottom: -18px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 11px;
          color: var(--primary-text-color);
          white-space: nowrap;
          opacity: 0.7;
        }
      </style>

      <div class="badge-container">
        <div class="badge ${isOff ? 'off' : ''}">
          <div class="temperature-display">
            ${temperaturesHtml}
            ${presetHtml}
          </div>
        </div>
        ${roomNameHtml}
      </div>
    `;

    // Ajoute l'écouteur de clic après le rendu
    const container = this.shadowRoot.querySelector('.badge-container');
    if (container) {
      container.addEventListener('click', () => this._handleClick());
    }
  }

  /**
   * Rendu des températures
   */
  _renderTemperatures() {
    const parts = [];

    if (this.config.show_current_temp && this._currentTemp != null) {
      parts.push(`
        <div class="current-temp">
          ${this._currentTemp.toFixed(1)}°
        </div>
      `);
    }

    if (this.config.show_target_temp && this._targetTemp != null) {
      parts.push(`
        <div class="target-temp">
          → ${this._targetTemp.toFixed(1)}°
        </div>
      `);
    }

    return parts.join('');
  }

  /**
   * Rendu du nom du preset
   */
  _renderPreset() {
    if (!this.config.show_preset) return '';
    
    const presetLabels = {
      'none': 'Manuel',
      'frost': 'Hors-gel',
      'eco': 'Éco',
      'comfort': 'Confort',
      'boost': 'Boost'
    };

    const label = presetLabels[this._preset] || this._preset;
    
    return `<div class="preset-name">${label}</div>`;
  }

  /**
   * Rendu du nom de la pièce
   */
  _renderRoomName() {
    if (!this.config.show_name) return '';
    
    return `<div class="room-name">${this._friendlyName}</div>`;
  }

  /**
   * Gestion du clic - Ouvre le dialogue more-info
   */
  _handleClick() {
    const event = new Event('hass-more-info', {
      bubbles: true,
      composed: true
    });
    event.detail = { entityId: this.config.entity };
    this.dispatchEvent(event);
  }

  // ====================================================================
  // MÉTHODES UTILITAIRES
  // ====================================================================

  /**
   * Retourne la hauteur de la carte (pour picture-elements)
   */
  getCardSize() {
    return 1;
  }

  /**
   * Retourne les informations de la carte (pour HACS)
   */
  static getConfigElement() {
    // TODO: Implémenter l'éditeur visuel en Phase 2
    return document.createElement('div');
  }
}

// Enregistrement de la carte dans Home Assistant
customElements.define('custom-thermostat-badge', CustomThermostatBadge);

// Configuration pour l'éditeur visuel (affichage dans l'interface)
window.customCards = window.customCards || [];
window.customCards.push({
  type: 'custom-thermostat-badge',
  name: 'Custom Thermostat Badge',
  description: 'Affiche un thermostat sous forme de badge avec animations et halos dynamiques',
  preview: true,
  documentationURL: 'https://github.com/airwaner/custom-thermostat-badge'
});

console.info(
  '%c CUSTOM-THERMOSTAT-BADGE %c v1.0.3 ',
  'color: white; background: #6496FF; font-weight: bold;',
  'color: #6496FF; background: white; font-weight: bold;'
);