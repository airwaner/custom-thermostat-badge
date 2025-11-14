# Custom Thermostat Badge

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2024.1.0+-orange.svg)

Carte personnalisée Home Assistant pour afficher vos thermostats sous forme de badges élégants sur un plan interactif (picture-elements).

**✨ Optimisée pour [Versatile Thermostat](https://github.com/jmcollin78/versatile_thermostat)** mais compatible avec tous les thermostats `climate.*`

## 🎯 Fonctionnalités

- ✅ **Rafraîchissement temps réel** - Mise à jour instantanée à chaque changement d'état
- 🎨 **Couleurs dynamiques** - Changement de couleur selon le preset et l'intensité de chauffe
- 💡 **Halos lumineux** - Effets de halo personnalisables (1 à 3 couches)
- 🔥 **Animations intelligentes** - Pulsation proportionnelle au pourcentage de chauffe (TPI)
- 📊 **Affichage configurable** - Température actuelle, consigne, preset, nom de la pièce
- 🎛️ **Forme rectangulaire** - Design "radiateur" avec angles arrondis
- ⚡ **Performance optimale** - Utilise `requestAnimationFrame` natif pour des animations fluides

## 📸 Aperçu

### Configuration et presets

<table>
  <tr>
    <td><img src="screenshots/01-configuration.png" alt="Configuration YAML" width="300"/></td>
    <td><img src="screenshots/02-badge-boost-plan.png" alt="Badge BOOST sur plan" width="300"/></td>
  </tr>
  <tr>
    <td align="center"><b>Configuration YAML</b><br/>Exemple complet avec tous les paramètres</td>
    <td align="center"><b>Badge BOOST sur plan</b><br/>Intégration picture-elements avec halo respiratoire</td>
  </tr>
</table>

### États des presets

| FROST | ECO | COMFORT |
|-------|-----|---------|
| ![FROST](screenshots/03-badge-frost.png) | ![ECO](screenshots/04-badge-eco.png) | ![COMFORT](screenshots/05-badge-comfort.png) |
| Hors-gel (bleu) | Éco (vert) | Confort (gris) |

**États affichés :**
- 🔴 **BOOST** - Rouge-orange avec halo intense et pulsation rapide (image plan)
- 🔵 **FROST** - Bleu avec halo froid
- 🟢 **ECO** - Vert avec halo doux
- ⚪ **COMFORT** - Jaune avec halo lumineux
- ⚫ **OFF** - Gris désaturé sans halo (non montré)

### Effet respiratoire du halo

Le halo pulse en intensité et en blur, proportionnellement au pourcentage de chauffe :
- **100%** = 1 seconde/cycle (très rapide)
- **50%** = 2 secondes/cycle (normal)
- **25%** = 4 secondes/cycle (lent)

## 📦 Installation

### Méthode 1 : HACS (Recommandé)

1. Ouvrez **HACS** dans Home Assistant
2. Cliquez sur **Frontend**
3. Cliquez sur les **3 points** en haut à droite → **Custom repositories**
4. Ajoutez l'URL : `https://github.com/votre-username/custom-thermostat-badge`
5. Catégorie : **Lovelace**
6. Cliquez sur **Ajouter**
7. Recherchez **Custom Thermostat Badge** et cliquez sur **Télécharger**
8. Redémarrez Home Assistant

### Méthode 2 : Manuel

1. Téléchargez le fichier `custom-thermostat-badge.js`
2. Copiez-le dans `/config/www/community/custom-thermostat-badge/`
3. Ajoutez la ressource dans Home Assistant :
   - Allez dans **Paramètres** → **Tableaux de bord** → **Ressources**
   - Cliquez sur **Ajouter une ressource**
   - URL : `/local/community/custom-thermostat-badge/custom-thermostat-badge.js`
   - Type : **Module JavaScript**
4. Redémarrez Home Assistant

## 🚀 Utilisation

### Configuration minimale

```yaml
type: custom:custom-thermostat-badge
entity: climate.thermostat_chambre_1
```

### Configuration complète

```yaml
type: custom:custom-thermostat-badge
entity: climate.thermostat_chambre_1

# Apparence
shape: rectangle              # Forme (rectangle uniquement pour l'instant)
size: 70                      # Taille en pixels (défaut: 70)

# Affichage
show_current_temp: true       # Affiche la température actuelle
show_target_temp: false       # Affiche la température de consigne
show_preset: false            # Affiche le nom du preset
show_name: false              # Affiche le nom de la pièce sous le badge

# Halos lumineux
halo_enabled: true            # Active/désactive les halos
halo_layers: 2                # Nombre de couches (1-3)

# Animations
animation_enabled: true       # Active/désactive les animations
animation_based_on_power: true # Base l'animation sur on_percent

# Couleurs personnalisées (optionnel)
colors:
  off: '#323232'
  frost:
    idle: '#6496FF'
    low: '#6496FF'
    high: '#4080FF'
  eco:
    idle: '#64C864'
    low: '#64C864'
    high: '#50B050'
  none:
    idle: '#FFFA64'
    low: '#FFFA64'
    high: '#FFE632'
  comfort:
    idle: '#ffbb00ff'
    low: '#ffa600ff'
    high: '#ff8800ff'
  boost:
    idle: '#ff3c00ff'
    low: '#ff0000ff'
    high: '#df0000ff'
```

### Utilisation dans picture-elements

```yaml
type: picture-elements
image: /local/images/plan_etage.png
elements:
  - type: custom:custom-thermostat-badge
    entity: climate.thermostat_chambre_1
    style:
      top: 20%
      left: 30%
    show_current_temp: true
    halo_enabled: true
    animation_enabled: true
    
  - type: custom:custom-thermostat-badge
    entity: climate.thermostat_chambre_2
    style:
      top: 20%
      left: 60%
    show_current_temp: true
    show_target_temp: true
```

## ⚙️ Options de configuration

| Option | Type | Défaut | Description |
|--------|------|--------|-------------|
| `entity` | `string` | **Requis** | Entité climate.* du thermostat |
| `shape` | `string` | `rectangle` | Forme du badge (rectangle) |
| `size` | `number` | `70` | Taille en pixels |
| `show_current_temp` | `boolean` | `true` | Affiche la température actuelle |
| `show_target_temp` | `boolean` | `false` | Affiche la température de consigne |
| `show_preset` | `boolean` | `false` | Affiche le nom du preset |
| `show_name` | `boolean` | `false` | Affiche le nom de la pièce |
| `halo_enabled` | `boolean` | `true` | Active les halos lumineux |
| `halo_layers` | `number` | `2` | Nombre de couches de halo (1-3) |
| `animation_enabled` | `boolean` | `true` | Active les animations |
| `animation_based_on_power` | `boolean` | `true` | Base l'animation sur on_percent |
| `colors` | `object` | _voir ci-dessous_ | Couleurs personnalisées |

### Structure des couleurs

```yaml
colors:
  off: '#323232'          # Couleur quand éteint
  [preset]:               # nom du preset (frost, eco, none, comfort, boost)
    idle: '#couleur'      # État inactif (is_device_active = false)
    low: '#couleur'       # Chauffe faible (on_percent < 50)
    high: '#couleur'      # Chauffe forte (on_percent >= 50)
```

## 🔧 Compatibilité

### Versatile Thermostat (Recommandé)

Cette carte utilise les attributs spécifiques de Versatile Thermostat :

- `preset_mode` : none, frost, eco, comfort, boost
- `is_device_active` : État d'activation
- `on_percent` : Pourcentage d'activation TPI (0-100)
- `device_power` : Puissance nominale en watts
- `current_temperature` : Température actuelle
- `temperature` : Température de consigne

### Autres thermostats climate.*

La carte est compatible avec tous les thermostats `climate.*` :
- Utilise `hvac_mode` et `hvac_action` si `is_device_active` absent
- Utilise `preset_mode` standard HA si disponible
- Fallback sur des valeurs par défaut si attributs manquants

## 🎨 Système de couleurs

### Logique de détermination de la couleur

1. **OFF** → Gris désaturé (grayscale + brightness)
2. **Preset actif** → Choix selon `on_percent` :
   - `idle` : Thermostat inactif ou on_percent = 0
   - `low` : Chauffe faible (on_percent < 50)
   - `high` : Chauffe forte (on_percent >= 50)

### Halos lumineux

- **Intensité** :
  - Idle : 50% d'opacité
  - Low : 70% d'opacité
  - High : 90% d'opacité
- **Couches** : 1 à 3 drop-shadows espacées
- **Blur** : 14px, 20px, 26px (selon le nombre de couches)

### Animations

- **Durée du cycle** : `100 / on_percent` secondes
  - 100% → 1 seconde (pulsation rapide)
  - 50% → 2 secondes (pulsation moyenne)
  - 10% → 10 secondes (pulsation lente)
- **Amplitude** : Scale de 1.0 à 1.1 (pulsation douce)
- **Courbe** : Sinusoïdale (ease in/out naturel)

## 🐛 Dépannage

### La carte ne s'affiche pas

1. Vérifiez que la ressource est bien chargée :
   - **Outils de développement** → **Console** → Recherchez "CUSTOM-THERMOSTAT-BADGE"
2. Videz le cache du navigateur (Ctrl+F5)
3. Vérifiez que l'entité existe et est de type `climate.*`

### Pas de rafraîchissement temps réel

1. Vérifiez que Home Assistant est à jour (≥ 2024.1.0)
2. Rechargez la page complètement (Ctrl+Shift+R)
3. Vérifiez la console pour des erreurs JavaScript

### Les animations ne fonctionnent pas

1. Vérifiez que `animation_enabled: true`
2. Vérifiez que `on_percent` existe dans les attributs de votre thermostat
3. L'animation ne se lance que si `is_device_active = true` et `on_percent > 0`

### Les couleurs ne changent pas

1. Vérifiez que `preset_mode` existe dans les attributs
2. Vérifiez l'orthographe des presets dans votre configuration
3. Consultez les logs HA pour voir les valeurs des attributs

## 📝 Changelog

### v1.0.0 (2025-11-14)

- ✨ Version initiale
- ✅ Rafraîchissement temps réel via subscribeEvents
- 🎨 Système de couleurs dynamiques (idle/low/high)
- 💡 Halos lumineux configurables (1-3 couches)
- 🔥 Animations proportionnelles au on_percent
- 📊 Affichage température actuelle/consigne/preset/nom
- 🎛️ Forme rectangulaire avec angles arrondis

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :

1. Forker le projet
2. Créer une branche (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commiter vos changements (`git commit -am 'Ajout d'une fonctionnalité'`)
4. Pusher la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Ouvrir une Pull Request

## 📜 Licence

MIT License - Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🙏 Remerciements

- [Versatile Thermostat](https://github.com/jmcollin78/versatile_thermostat) - Intégration thermostat avancée
- [Home Assistant](https://www.home-assistant.io/) - Domotique open-source
- La communauté Home Assistant

## 📧 Support

- 🐛 **Issues** : [GitHub Issues](https://github.com/votre-username/custom-thermostat-badge/issues)
- 💬 **Forum** : [Community Forum](https://community.home-assistant.io/)
- 📖 **Wiki** : [Documentation](https://github.com/votre-username/custom-thermostat-badge/wiki)

---

**⭐ Si cette carte vous est utile, n'hésitez pas à mettre une étoile sur GitHub !**
