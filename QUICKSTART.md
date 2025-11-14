# ⚡ QUICK START - Installation en 5 minutes

**Pour les pressés qui veulent voir le badge fonctionner MAINTENANT !**

## 📋 Prérequis (30 secondes)

- [ ] Home Assistant installé et accessible
- [ ] File Editor ou accès SSH/Samba
- [ ] Un thermostat `climate.*` fonctionnel

---

## 🚀 ÉTAPE 1 : Copier le fichier (1 minute)

### Via File Editor

1. Ouvrir **File Editor** dans HA
2. Aller dans `/config/www/`
3. Créer le dossier `community/custom-thermostat-badge/`
4. Copier `custom-thermostat-badge.js` dedans

**Chemin final :** `/config/www/community/custom-thermostat-badge/custom-thermostat-badge.js`

---

## 📦 ÉTAPE 2 : Déclarer la ressource (1 minute)

1. **Paramètres** → **Tableaux de bord** → **3 points** → **Ressources**
2. **+ Ajouter une ressource**
3. URL : `/local/community/custom-thermostat-badge/custom-thermostat-badge.js`
4. Type : **Module JavaScript**
5. **Créer**

---

## 🔄 ÉTAPE 3 : Redémarrer (2 minutes)

1. **Paramètres** → **Système** → **Redémarrer**
2. Attendre 1-2 minutes

---

## ✅ ÉTAPE 4 : Tester (1 minute)

1. Tableau de bord → **+ Ajouter une carte**
2. **Carte manuelle**
3. Coller ce code (remplacez `climate.thermostat_chambre_1` par votre entité) :

```yaml
type: custom:custom-thermostat-badge
entity: climate.thermostat_chambre_1
```

4. **Enregistrer**

---

## 🎉 RÉSULTAT

Vous devez voir :
- ✅ Un rectangle avec la température
- ✅ Couleur selon le preset
- ✅ Halo lumineux si le thermostat chauffe
- ✅ Animation de pulsation si actif

---

## 🐛 Ça ne fonctionne pas ?

### 1. Vérifier le chargement

Appuyez sur **F12** → Onglet **Console** → Cherchez :
```
CUSTOM-THERMOSTAT-BADGE v1.0.0
```

✅ Visible → C'est chargé !  
❌ Pas visible → Vérifiez les étapes 1 et 2

### 2. Erreur "Custom element doesn't exist"

→ Redémarrez HA complètement  
→ Videz le cache (Ctrl+F5)

### 3. Badge ne s'affiche pas

→ Vérifiez que l'entité existe dans **Outils dev** → **États**  
→ Vérifiez que c'est bien une entité `climate.*`

---

## 📖 Et maintenant ?

### Étape suivante : Configuration complète

Ajoutez plus d'options :

```yaml
type: custom:custom-thermostat-badge
entity: climate.thermostat_chambre_1
size: 70
show_current_temp: true
show_target_temp: true
show_preset: true
show_name: true
halo_enabled: true
halo_layers: 2
animation_enabled: true
```

### Intégration sur plan d'étage

```yaml
type: picture-elements
image: /local/images/plan.png
elements:
  - type: custom:custom-thermostat-badge
    entity: climate.thermostat_chambre_1
    style:
      top: 50%
      left: 50%
    show_current_temp: true
```

### Documentation complète

Pour aller plus loin :
- 📚 **INSTALLATION.md** - Guide détaillé complet
- 📝 **configuration-example.yaml** - Exemples pour 6 thermostats
- 📖 **README.md** - Documentation de référence

---

## ⏱️ Temps total : 5 minutes

Félicitations, vous avez installé votre custom card ! 🎉

**Prochaine étape :** Consultez `INSTALLATION.md` pour les tests avancés et l'intégration complète.
