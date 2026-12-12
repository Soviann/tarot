import { ArrowLeft, ChevronDown, ExternalLink } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { Link } from "react-router-dom";
import BadgeEmoji from "../components/BadgeEmoji";

// Source : backend/src/Enum/BadgeType.php — mettre à jour si les badges changent.
export const BADGE_CATEGORIES: { badges: { description: string; emoji: string; label: string; type: string }[]; category: string }[] = [
  {
    category: "Progression",
    badges: [
      { description: "Jouer sa première donne", emoji: "🎮", label: "Première donne", type: "first_game" },
      { description: "Jouer 100 donnes", emoji: "💯", label: "Centurion", type: "centurion" },
      { description: "Jouer 10 sessions", emoji: "🔟", label: "Habitué", type: "regular" },
      { description: "Obtenir tous les autres badges", emoji: "⚾", label: "Attrapez-les tous", type: "catch_them_all" },
    ],
  },
  {
    category: "Performance",
    badges: [
      { description: "5 victoires consécutives comme preneur", emoji: "🔥", label: "Inarrêtable", type: "champion_streak" },
      { description: "Réussir un Chelem annoncé", emoji: "👑", label: "Premier Chelem", type: "first_chelem" },
      { description: "Tenter une Garde Contre", emoji: "⚔️", label: "Kamikaze", type: "kamikaze" },
      { description: "Réussir une Garde Sans", emoji: "🎯", label: "Sans filet", type: "no_net" },
      { description: "Réussir 5 Petits au bout", emoji: "🃏", label: "Petit malin", type: "petit_malin" },
      { description: "10 victoires en défense d'affilée", emoji: "🛡️", label: "Muraille", type: "wall" },
      { description: "Tenter un chelem annoncé", emoji: "🎲", label: "Audacieux", type: "audacious" },
      { description: "Réussir une garde contre", emoji: "🏆", label: "Garde contre réussie", type: "garde_contre_won" },
      { description: "Réussir un chelem non annoncé", emoji: "🎩", label: "Chelem surprise", type: "surprise_chelem" },
      { description: "Déclarer une poignée triple", emoji: "🤲", label: "Poignée triple", type: "triple_poignee" },
      { description: "Gagner avec 0 bout", emoji: "🎯", label: "Zéro bout", type: "zero_bout" },
      { description: "Gagner en s'appelant soi-même", emoji: "🤙", label: "Auto-appel", type: "self_caller" },
      { description: "Gagner à +10 points du contrat", emoji: "💪", label: "Confortable +10", type: "comfortable_10" },
      { description: "Gagner à +20 points du contrat", emoji: "🦾", label: "Confortable +20", type: "comfortable_20" },
      { description: "Gagner à +30 points du contrat", emoji: "🔥", label: "Confortable +30", type: "comfortable_30" },
      { description: "Gagner à +40 points du contrat", emoji: "🌋", label: "Confortable +40", type: "comfortable_40" },
      { description: "Gagner à +50 points du contrat", emoji: "☀️", label: "Confortable +50", type: "comfortable_50" },
      { description: "Remporter une donne avec exactement 0 points de marge", emoji: "⚖️", label: "Main du destin", type: "destiny_hand" },
    ],
  },
  {
    category: "Fun",
    badges: [
      { description: "Remonter de dernier à premier en une session", emoji: "📈", label: "Comeback", type: "comeback" },
      { description: "Finir dernier 5 fois", emoji: "💀", label: "Lanterne rouge", type: "last_place" },
      { description: "Recevoir 10 étoiles", emoji: "⭐", label: "Collectionneur d'étoiles", type: "star_collector" },
      { description: "Perdre à moins de 2 points du contrat", emoji: "😓", label: "Si près du but", type: "close_call" },
      { description: "Perdre avec 3 bouts", emoji: "🤦", label: "3 bouts pour rien", type: "three_outliers_loss" },
      { description: "5 défaites consécutives comme preneur", emoji: "📉", label: "Série noire", type: "losing_streak" },
      { description: "Recevoir 20 étoiles", emoji: "🌟", label: "Étoile montante", type: "rising_star" },
      { description: "3 étoiles en moins de 2 heures", emoji: "☄️", label: "Pluie d'étoiles", type: "star_shower" },
      { description: "???", emoji: "🕹️", label: "???", type: "konami" },
    ],
  },
  {
    category: "Social",
    badges: [
      { description: "Appeler le même partenaire 5 fois de suite", emoji: "📞", label: "Appel à un ami", type: "friend_caller" },
      { description: "Jouer une session de plus de 3 heures", emoji: "⏰", label: "Marathon", type: "marathon" },
      { description: "Jouer une donne après minuit", emoji: "🌙", label: "Noctambule", type: "night_owl" },
      { description: "Jouer avec 10 joueurs différents", emoji: "👥", label: "Sociable", type: "social" },
    ],
  },
];

function AccordionSection({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className="rounded-xl bg-surface-primary">
      <button
        aria-controls={`${id}-panel`}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 text-left font-medium text-text-primary"
        id={`${id}-header`}
        onClick={() => setOpen(!open)}
        type="button"
      >
        <span>{title}</span>
        <ChevronDown
          className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        aria-labelledby={`${id}-header`}
        className="px-4 pb-4 text-sm leading-relaxed text-text-secondary"
        hidden={!open}
        id={`${id}-panel`}
        role="region"
      >
        {children}
      </div>
    </div>
  );
}

export default function Help() {
  return (
    <div className="flex flex-col gap-4 p-4 lg:p-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          aria-label="Retour à l'accueil"
          className="rounded-lg p-1.5 text-text-secondary hover:bg-surface-tertiary"
          to="/"
        >
          <ArrowLeft className="size-5 lg:size-6" />
        </Link>
        <h1 className="text-xl font-bold text-text-primary">Aide</h1>
      </div>

      {/* Installation — toujours visible */}
      <section className="rounded-xl bg-surface-primary p-4">
        <h2 className="mb-2 font-semibold text-text-primary">Installation</h2>
        <p className="text-sm leading-relaxed text-text-secondary">
          L'application est une <strong>Progressive Web App</strong> (PWA).
          Elle s'utilise dans un navigateur mobile et peut être ajoutée à
          l'écran d'accueil :
        </p>
        <ol className="mt-2 list-inside list-decimal text-sm leading-relaxed text-text-secondary">
          <li>
            Ouvrir l'application dans <strong>Chrome</strong> (Android) ou{" "}
            <strong>Safari</strong> (iOS)
          </li>
          <li>Appuyer sur le menu du navigateur</li>
          <li>
            Sélectionner <strong>« Ajouter à l'écran d'accueil »</strong>
          </li>
          <li>L'icône apparaît comme une application native</li>
        </ol>
      </section>

      {/* Sections en accordéon */}
      <AccordionSection title="Concepts clés">
        <table className="w-full text-left">
          <tbody>
            <tr className="border-b border-surface-border">
              <td className="py-1.5 pr-3 font-medium text-text-primary">
                Joueur
              </td>
              <td className="py-1.5">Personne inscrite dans l'application</td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5 pr-3 font-medium text-text-primary">
                Session
              </td>
              <td className="py-1.5">
                Partie regroupant exactement 5 joueurs
              </td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5 pr-3 font-medium text-text-primary">
                Donne
              </td>
              <td className="py-1.5">
                Un tour de jeu (une « main ») produisant des scores
              </td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5 pr-3 font-medium text-text-primary">
                Preneur
              </td>
              <td className="py-1.5">Le joueur qui a annoncé un contrat</td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5 pr-3 font-medium text-text-primary">
                Partenaire
              </td>
              <td className="py-1.5">
                Le joueur dont le roi a été appelé par le preneur
              </td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5 pr-3 font-medium text-text-primary">
                Contrat
              </td>
              <td className="py-1.5">
                Petite, Garde, Garde Sans ou Garde Contre
              </td>
            </tr>
            <tr>
              <td className="py-1.5 pr-3 font-medium text-text-primary">
                Donneur
              </td>
              <td className="py-1.5">
                Distribue les cartes, tourne automatiquement
              </td>
            </tr>
          </tbody>
        </table>
      </AccordionSection>

      <AccordionSection title="Gestion des joueurs">
        <p>
          Accessible via l'onglet <strong>Joueurs</strong> dans la barre de
          navigation.
        </p>
        <h3 className="mt-3 font-medium text-text-primary">
          Ajouter un joueur
        </h3>
        <ol className="mt-1 list-inside list-decimal">
          <li>Appuyer sur le bouton + (en bas à droite)</li>
          <li>Saisir le nom du joueur</li>
          <li>Valider</li>
        </ol>
        <p className="mt-2">
          Chaque joueur possède un avatar coloré généré automatiquement à
          partir de ses initiales.
        </p>
        <h3 className="mt-3 font-medium text-text-primary">
          Modifier un joueur
        </h3>
        <p className="mt-1">
          Appuyer sur un joueur dans la liste pour ouvrir sa fiche. Il est
          possible de :
        </p>
        <ul className="mt-1 list-inside list-disc">
          <li>Renommer le joueur</li>
          <li>
            Choisir la couleur de l'avatar (automatique, 10 couleurs prédéfinies
            ou couleur personnalisée)
          </li>
          <li>
            Activer / désactiver le joueur (un joueur inactif n'apparaît plus
            dans les sélections)
          </li>
        </ul>
        <h3 className="mt-3 font-medium text-text-primary">Rechercher</h3>
        <p className="mt-1">
          Utiliser la barre de recherche en haut de la liste pour filtrer par
          nom.
        </p>
      </AccordionSection>

      <AccordionSection title="Groupes de joueurs">
        <p>
          Les groupes permettent de créer des cercles de jeu (ex :
          « soirées du mardi », « famille ») et d'afficher des
          statistiques propres à chaque groupe.
        </p>
        <h3 className="mt-3 font-medium text-text-primary">Créer un groupe</h3>
        <ol className="mt-1 list-inside list-decimal">
          <li>Aller dans l'onglet <strong>Groupes</strong></li>
          <li>Appuyer sur le bouton +</li>
          <li>Saisir un nom et sélectionner les joueurs membres</li>
          <li>Valider</li>
        </ol>
        <h3 className="mt-3 font-medium text-text-primary">Association automatique</h3>
        <p className="mt-1">
          Quand tous les joueurs d'une session appartiennent à un seul
          groupe, la session est automatiquement associée à ce groupe.
        </p>
        <h3 className="mt-3 font-medium text-text-primary">Association manuelle</h3>
        <p className="mt-1">
          Le sélecteur de groupe en haut de l'écran de session permet de
          changer manuellement le groupe. Les joueurs non membres sont
          automatiquement ajoutés au groupe.
        </p>
        <h3 className="mt-3 font-medium text-text-primary">Statistiques par groupe</h3>
        <p className="mt-1">
          Sur la page Statistiques, un filtre permet de voir les classements
          et scores uniquement pour les sessions d'un groupe donné.
        </p>
      </AccordionSection>

      <AccordionSection title="Démarrer une session">
        <ol className="list-inside list-decimal">
          <li>
            Sélectionner <strong>5 joueurs</strong> parmi la liste
          </li>
          <li>
            Appuyer sur <strong>« Démarrer »</strong>
          </li>
        </ol>
        <p className="mt-2">
          Si une session active existe déjà avec les mêmes 5 joueurs,
          l'application la reprend automatiquement.
        </p>
        <p className="mt-2">
          Le <strong>donneur</strong> est attribué automatiquement (premier
          joueur par ordre alphabétique) et tourne après chaque donne.
        </p>
        <p className="mt-2">
          Pour <strong>changer le donneur manuellement</strong>, appuyer sur
          l'icône de cartes (badge bleu) du donneur actuel dans le tableau des
          scores, puis sélectionner le nouveau donneur.
        </p>
      </AccordionSection>

      <AccordionSection title="Écran de session">
        <h3 className="font-medium text-text-primary">Tableau des scores</h3>
        <p className="mt-1">
          Bandeau horizontal avec les 5 joueurs, leur score cumulé (vert =
          positif, rouge = négatif) et une icône de cartes sur le donneur.
          Appuyer sur cette icône pour changer le donneur manuellement.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">Donne en cours</h3>
        <p className="mt-1">
          Si une donne est en cours, un bandeau indique le preneur, le
          contrat et un chronomètre du temps écoulé, avec un bouton
          « Compléter ».
        </p>

        <h3 className="mt-3 font-medium text-text-primary">Historique</h3>
        <p className="mt-1">
          Liste des donnes jouées montrant le numéro, le preneur, le
          partenaire, le contrat et le résultat. Appuyer sur une donne pour
          voir le détail : nombre de bouts, écart au contrat et score de
          chaque joueur.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Modifier les joueurs
        </h3>
        <p className="mt-1">
          Bouton ⇄ pour changer un ou plusieurs joueurs sans repasser par
          l'accueil. Désactivé tant qu'une donne est en cours.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Réordonner les joueurs
        </h3>
        <p className="mt-1">
          Via le menu (trois points) → <strong>« Changer l'ordre »</strong>.
          Les flèches haut/bas permettent de réorganiser les joueurs autour de
          la table. L'ordre affecte le tableau des scores, le graphique
          d'évolution et la rotation du donneur.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Partager (QR code)
        </h3>
        <p className="mt-1">
          Via le menu → <strong>« Partager (QR) »</strong>. Un QR code
          s'affiche avec l'URL de la session. Un mode plein écran facilite le
          scan depuis un autre téléphone ou une TV.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Récapitulatif de session
        </h3>
        <p className="mt-1">
          Via le menu → <strong>« Récap »</strong>. Affiche un podium, le
          classement complet, les faits marquants (MVP, lanterne rouge,
          meilleur/pire score, contrat le plus joué, durée, nombre de donnes)
          et des distinctions humoristiques attribuées aux joueurs. Un bouton
          « Partager » permet de générer une image PNG du récapitulatif.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Clôturer une session
        </h3>
        <p className="mt-1">
          Via le menu → <strong>« Terminer la session »</strong>. Après
          confirmation, la session est clôturée : un bandeau « Session
          terminée » s'affiche et plus aucune donne ne peut être ajoutée. Il
          est aussi possible de clôturer toutes les sessions d'un groupe depuis
          la page du groupe.
        </p>
      </AccordionSection>

      <AccordionSection title="Saisir une donne">
        <h3 className="font-medium text-text-primary">
          Étape 1 — Début de la donne
        </h3>
        <ol className="mt-1 list-inside list-decimal">
          <li>Sélectionner le preneur</li>
          <li>Choisir le contrat (Petite ×1, Garde ×2, Garde Sans ×4, Garde Contre ×6)</li>
          <li>Valider</li>
        </ol>
        <p className="mt-2">
          Le raccourci <strong>« Même config »</strong> pré-remplit le preneur
          et le contrat de la dernière donne.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Étape 2 — Fin de la donne
        </h3>
        <ol className="mt-1 list-inside list-decimal">
          <li>Sélectionner le partenaire (ou « Seul »)</li>
          <li>Nombre d'oudlers (0 à 3)</li>
          <li>Points réalisés (0 à 91)</li>
          <li>Bonus optionnels (poignée, petit au bout, chelem)</li>
          <li>Vérifier l'aperçu des scores et valider</li>
        </ol>

        <h3 className="mt-3 font-medium text-text-primary">
          Saisie vocale
        </h3>
        <p className="mt-1">
          À l'étape 2, un bouton <strong>microphone</strong> permet de dicter
          le résultat en français (ex : « cinquante-six points, appelé Pierre,
          petit au bout »). Les champs sont pré-remplis automatiquement.
          Disponible sur Chrome, Edge et Safari.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Annulation rapide
        </h3>
        <p className="mt-1">
          Après validation d'une donne, un bouton flottant{" "}
          <strong>« Annuler »</strong> apparaît pendant 5 secondes. Appuyer
          dessus supprime immédiatement la donne sans confirmation.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Modifier / Supprimer
        </h3>
        <p className="mt-1">
          Seule la dernière donne est modifiable ou supprimable. Les scores
          sont automatiquement recalculés.
        </p>
      </AccordionSection>

      <AccordionSection title="Consulter les statistiques">
        <h3 className="font-medium text-text-primary">Classement global</h3>
        <p className="mt-1">
          Métriques (total donnes/sessions, durée moyenne par donne, temps de
          jeu total), classement par score total et répartition des contrats.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Filtrer par dates
        </h3>
        <p className="mt-1">
          Des raccourcis (30 j, 3 mois, 6 mois, 1 an, Tout) et deux champs de
          date permettent de restreindre les statistiques à une période
          donnée. Disponible sur les statistiques globales et par joueur.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Comparaison face à face
        </h3>
        <p className="mt-1">
          Appuyer sur le bouton <strong>« VS »</strong> en haut de la page
          Statistiques pour accéder à la comparaison. Sélectionner deux
          joueurs pour voir leurs statistiques sur les sessions communes :
          victoires en tant que preneur, confrontations directes,
          partenariats et scores moyens.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Statistiques par joueur
        </h3>
        <p className="mt-1">
          Appuyer sur un joueur pour voir : taux de victoire, score moyen,
          meilleur/pire score, répartition des rôles, contrats pris et
          évolution des scores.
        </p>

        <h3 className="mt-3 font-medium text-text-primary">
          Graphique de session
        </h3>
        <p className="mt-1">
          Un graphique d'évolution apparaît automatiquement dans l'écran de
          session dès 2 donnes terminées.
        </p>
      </AccordionSection>

      <AccordionSection title="Système d'étoiles">
        <p>
          Les étoiles permettent de pénaliser un joueur (retard, mauvaise
          conduite, etc.).
        </p>
        <ul className="mt-2 list-inside list-disc">
          <li>Appuyer sur la zone d'étoiles sous le score d'un joueur</li>
          <li>
            À <strong>3 étoiles</strong> : pénalité automatique (−100 pts pour
            le joueur, +25 pts pour les 4 autres)
          </li>
          <li>Le compteur revient à 0 après chaque pénalité</li>
        </ul>
        <p className="mt-2">
          Les pénalités sont incluses dans les scores cumulés et les
          statistiques.
        </p>
      </AccordionSection>

      <AccordionSection title="Classement ELO">
        <p>
          Le système ELO fournit un classement dynamique tenant compte du
          niveau des adversaires.
        </p>
        <ul className="mt-2 list-inside list-disc">
          <li>Chaque joueur démarre à 1500 ELO</li>
          <li>
            Battre des joueurs mieux classés rapporte plus de points
          </li>
          <li>
            Le preneur voit son ELO évoluer plus fortement que le partenaire
            ou les défenseurs
          </li>
        </ul>
        <p className="mt-2">
          Visible dans les statistiques globales et sur la fiche de chaque
          joueur.
        </p>
      </AccordionSection>

      <AccordionSection title="Badges">
        <div className="space-y-4">
          {BADGE_CATEGORIES.map(({ badges, category }) => (
            <div key={category}>
              <h3 className="font-medium text-text-primary">{category}</h3>
              <div className="mt-2 space-y-2">
                {badges.map((badge) => (
                  <div key={badge.label} className="flex items-start gap-3">
                    <BadgeEmoji className="text-xl" emoji={badge.emoji} type={badge.type} />
                    <div>
                      <span className="text-sm font-medium text-text-primary">{badge.label}</span>
                      <p className="text-xs text-text-muted">{badge.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </AccordionSection>

      <AccordionSection title="Utilisation sur Smart TV">
        <p>
          Compatible avec les Smart TV Samsung (Tizen 5.0+) et LG (webOS
          5.0+).
        </p>
        <ul className="mt-2 list-inside list-disc">
          <li>Ouvrir le navigateur intégré de la TV</li>
          <li>L'interface s'adapte automatiquement à l'écran large</li>
          <li>
            Navigation à la télécommande : flèches + Enter/OK
          </li>
          <li>Un anneau bleu indique l'élément focalisé</li>
        </ul>
      </AccordionSection>

      <AccordionSection title="Thème sombre">
        <p>
          L'application supporte un mode sombre. Appuyer sur l'icône{" "}
          <strong>lune</strong> (☽) en haut à droite de l'écran, à gauche de
          l'icône d'aide, pour basculer. En mode sombre, l'icône devient un{" "}
          <strong>soleil</strong> (☀).
        </p>
        <p className="mt-2">
          Au premier lancement, l'application suit la préférence système du
          navigateur. Le choix est ensuite mémorisé automatiquement et persiste
          entre les visites.
        </p>
      </AccordionSection>

      <AccordionSection title="Règles de calcul des scores">
        <h3 className="font-medium text-text-primary">
          Points nécessaires pour gagner
        </h3>
        <table className="mt-1 w-full text-left">
          <thead>
            <tr className="border-b border-surface-border">
              <th className="py-1.5 font-medium text-text-primary">
                Oudlers
              </th>
              <th className="py-1.5 font-medium text-text-primary">
                Points requis
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-surface-border">
              <td className="py-1.5">0</td>
              <td className="py-1.5">56</td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5">1</td>
              <td className="py-1.5">51</td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5">2</td>
              <td className="py-1.5">41</td>
            </tr>
            <tr>
              <td className="py-1.5">3</td>
              <td className="py-1.5">36</td>
            </tr>
          </tbody>
        </table>

        <h3 className="mt-3 font-medium text-text-primary">Score de base</h3>
        <p className="mt-1">
          (|points réalisés − points requis| + 25) × multiplicateur du contrat
        </p>
        <p className="mt-1">
          Petite ×1, Garde ×2, Garde Sans ×4, Garde Contre ×6
        </p>

        <h3 className="mt-3 font-medium text-text-primary">Bonus</h3>
        <table className="mt-1 w-full text-left">
          <tbody>
            <tr className="border-b border-surface-border">
              <td className="py-1.5">Poignée simple</td>
              <td className="py-1.5">+20</td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5">Poignée double</td>
              <td className="py-1.5">+30</td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5">Poignée triple</td>
              <td className="py-1.5">+40</td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5">Petit au bout</td>
              <td className="py-1.5">10 × multiplicateur</td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5">Chelem annoncé gagné</td>
              <td className="py-1.5">+400</td>
            </tr>
            <tr className="border-b border-surface-border">
              <td className="py-1.5">Chelem annoncé perdu</td>
              <td className="py-1.5">−200</td>
            </tr>
            <tr>
              <td className="py-1.5">Chelem non annoncé gagné</td>
              <td className="py-1.5">+200</td>
            </tr>
          </tbody>
        </table>

        <h3 className="mt-3 font-medium text-text-primary">
          Répartition (5 joueurs)
        </h3>
        <p className="mt-1">
          Preneur : base × 2 | Partenaire : base × 1 | Chaque défenseur :
          base × −1
        </p>
        <p className="mt-1">
          Si le preneur appelle son propre roi : Preneur × 4, chaque
          défenseur × −1.
        </p>
        <p className="mt-2 text-xs text-text-muted">
          La somme des scores est toujours égale à 0.
        </p>
      </AccordionSection>

      {/* Lien GitHub */}
      <a
        className="flex items-center justify-center gap-2 rounded-xl bg-surface-primary px-4 py-3 text-sm font-medium text-accent-500 hover:bg-surface-tertiary dark:text-accent-300 halloween:text-accent-300"
        href="https://github.com/Soviann/tarot"
        rel="noopener noreferrer"
        target="_blank"
      >
        <ExternalLink className="size-4" />
        Voir le projet sur GitHub
      </a>
    </div>
  );
}
