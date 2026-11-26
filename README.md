# DIGNA

Site vitrine de l'association **DIGNA** — Redonner dignité et espoir aux personnes en situation de mendicité au Bénin.

## Fonctionnalités
- Landing page moderne, chaleureuse, mobile-first
- Simulateur d'impact de don (FCFA)
- Module de don Mobile Money (MTN MoMo, Moov Money, Celtiis Cash) avec numéro `01 43 85 42 28`
- Bouton copier numéro, redirection paiement configurable (`PAYMENT_REDIRECT_URL` dans `script.js`)
- Confirmation WhatsApp pré-remplie
- Timeline d'accompagnement, carrousel témoignages, formulaires bénévolat/signalement
- Animations au scroll, modales accessibles

## Configuration paiement
Dans `script.js`, définir :
```js
const PAYMENT_REDIRECT_URL = 'https://...'; // FedaPay / Kkiapay / MTN MoMo
```

## Déploiement
Site statique (HTML/CSS/JS), déployé sur Vercel.
