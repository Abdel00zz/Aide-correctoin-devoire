import { ExamData } from "./types";

export const initialData: ExamData = {
  "examen": "Examen National du Baccalauréat 2026",
  "matiere": "Mathématiques — Sciences Physiques / SVT / Sc. Agronomiques",
  "session": "Session ordinaire",
  "exercices": [
    {
      "titre": "Exercice 1 — Géométrie dans l'espace",
      "points": 3,
      "intro": "Repère orthonormé direct. $A(-1,0,1)$, $B(-3,2,2)$, $C(-1,1,2)$, $D(2,7,-4)$ ; $(\\Delta)$ par $D$ dirigée par $\\vec u(2,1,2)$.",
      "questions": [
        {
          "q": "1.a",
          "b": "0,5",
          "tech": "Produit vectoriel $\\overrightarrow{AB}(-2,2,1)\\wedge\\overrightarrow{AC}(0,1,1)$ via déterminants.",
          "ans": "$\\overrightarrow{AB}\\wedge\\overrightarrow{AC}=\\vec i+2\\vec j-2\\vec k$"
        },
        {
          "q": "1.b",
          "b": "0,25",
          "tech": "Normale $(1,2,-2)$ ; injecter $A$ : $-1-2+d=0$.",
          "ans": "$x+2y-2z+3=0$ ✓"
        },
        {
          "q": "1.c",
          "b": "0,5",
          "tech": "$\\vec u\\cdot(\\overrightarrow{AB}\\wedge\\overrightarrow{AC})=2+2-4$.",
          "ans": "$=0\\Rightarrow(\\Delta)\\parallel(ABC)$"
        },
        {
          "q": "2.a",
          "b": "0,5",
          "tech": "$\\overrightarrow{\\Omega D}(2,4,-4)\\cdot\\vec u=0\\Rightarrow R=\\Omega D=\\sqrt{36}$.",
          "ans": "$R=6$"
        },
        {
          "q": "2.b",
          "b": "0,75",
          "tech": "$d(\\Omega,(ABC))=\\frac{|6+3|}{3}=3$ ; $r=\\sqrt{R^2-d^2}$.",
          "ans": "$r=\\sqrt{27}=3\\sqrt3$ ✓"
        },
        {
          "q": "2.c",
          "b": "0,5",
          "tech": "$\\overrightarrow{C\\Omega}(1,2,-2)$ = normale, $C\\Omega=d=3$.",
          "ans": "$C$ centre du cercle $(\\Gamma)$"
        }
      ]
    },
    {
      "titre": "Exercice 2 — Nombres complexes",
      "points": 3,
      "intro": "$a=\\frac{\\sqrt3}{2}+\\frac12 i$, $b=e^{i\\pi/6}$, $c=1$.",
      "questions": [
        {
          "q": "1.a",
          "b": "0,5",
          "tech": "$|a|=1$, $\\cos\\theta=\\frac{\\sqrt3}{2},\\sin\\theta=\\frac12$.",
          "ans": "$a=e^{i\\pi/6}$"
        },
        {
          "q": "1.b",
          "b": "0,5",
          "tech": "$b^2=e^{i\\pi/3}=a$ ; $b\\bar b=|b|^2$.",
          "ans": "$b^2=a$ ✓ ; $b\\bar b=1$ ✓"
        },
        {
          "q": "1.c",
          "b": "0,5",
          "tech": "Développer $(2-\\sqrt3)i(a+1)$ et comparer à $a-1$.",
          "ans": "Identité vérifiée"
        },
        {
          "q": "2.a",
          "b": "0,5",
          "tech": "$d=a+1=b\\bar b+b^2=b(b+\\bar b)$, $b+\\bar b=\\sqrt3\\in\\mathbb R$.",
          "ans": "$d=\\sqrt3\\,b$ ; $O,B,D$ alignés"
        },
        {
          "q": "2.b",
          "b": "0,5",
          "tech": "$\\arg(d)$ d'après l'énoncé.",
          "ans": "$\\arg(d)\\equiv\\frac{\\pi}{12}\\,[2\\pi]$"
        },
        {
          "q": "3.a",
          "b": "0,5",
          "tech": "$\\frac{a-c}{d}=\\frac{a-1}{a+1}=(2-\\sqrt3)i$ imaginaire pur.",
          "ans": "$(AC)\\perp(OD)$"
        },
        {
          "q": "3.b",
          "b": "0,5",
          "tech": "$\\overrightarrow{AD}=\\overrightarrow{OC}$, $OC=OA=1$.",
          "ans": "$OCDA$ losange"
        }
      ]
    },
    {
      "titre": "Exercice 3 — Probabilités",
      "points": 2.5,
      "intro": "Urne : 5 blanches, 4 noires, 2 vertes. Tirage simultané de 3. Univers $\\binom{11}{3}=165$.",
      "questions": [
        {
          "q": "1.a",
          "b": "0,5",
          "tech": "$\\binom53+\\binom43+\\binom23=10+4+0$.",
          "ans": "$p(A)=\\frac{14}{165}$ ✓"
        },
        {
          "q": "1.b",
          "b": "0,5",
          "tech": "$\\bar B$ = aucune verte : $\\frac{\\binom93}{165}=\\frac{84}{165}$.",
          "ans": "$p(B)=\\frac{27}{55}$ ✓"
        },
        {
          "q": "2",
          "b": "0,5",
          "tech": "$A\\cap B=\\varnothing$ ; $p(A\\cup B)=p(A)+p(B)$.",
          "ans": "$\\frac{95}{165}=\\frac{19}{33}$"
        },
        {
          "q": "3.a",
          "b": "0,75",
          "tech": "$p(0)=\\frac{84}{165}$, $p(1)=\\frac{72}{165}$, $p(2)=\\frac{9}{165}$.",
          "ans": "Somme $=1$ ✓"
        },
        {
          "q": "3.b",
          "b": "0,25",
          "tech": "$E(X)=\\frac{72+18}{165}=\\frac{90}{165}$.",
          "ans": "$E(X)=\\frac{6}{11}$ ✓"
        }
      ]
    },
    {
      "titre": "Exercice 4 — Fonctions $g,h$ et aire",
      "points": 2.5,
      "intro": "$g(x)=1-\\ln x$, $h(x)=x^2e^{x-1}$ sur $]0,+\\infty[$.",
      "questions": [
        {
          "q": "1.a",
          "b": "0,5",
          "tech": "$g(1)=1-\\ln1$, $h(1)=e^0$.",
          "ans": "$g(1)=1$ ; $h(1)=1$"
        },
        {
          "q": "1.b",
          "b": "0,5",
          "tech": "$1-\\ln x=0\\Leftrightarrow\\ln x=1$.",
          "ans": "$x=e$"
        },
        {
          "q": "I.1.b",
          "b": "0,5",
          "tech": "IPP : $\\int_1^e\\ln x=[x\\ln x-x]_1^e=1$.",
          "ans": "$\\int_1^e g=e-2$ ✓"
        },
        {
          "q": "I.1.c",
          "b": "0,5",
          "tech": "$H'(x)=e^{x-1}x^2=h(x)$.",
          "ans": "$\\int_1^e h=e^{e-1}(e^2-2e+2)-1$"
        },
        {
          "q": "I.1.d",
          "b": "0,5",
          "tech": "Aire $=\\int_1^e(g-h)$.",
          "ans": "$\\mathcal A=e-1-e^{e-1}(e^2-2e+2)$"
        }
      ]
    },
    {
      "titre": "Problème — $f(x)=e^{x-1}-\\frac{\\ln x}{x}$",
      "points": 6,
      "intro": "Étude, bijection $\\varphi$, suite $u_{n+1}=\\varphi^{-1}(u_n)$.",
      "questions": [
        {
          "q": "II.1.a",
          "b": "0,5",
          "tech": "$e^{x-1}\\to e^{-1}$, $\\frac{\\ln x}{x}\\to-\\infty$.",
          "ans": "$\\lim_{0^+}f=+\\infty$ ; asymptote $x=0$"
        },
        {
          "q": "II.1.b",
          "b": "0,25",
          "tech": "$e^{x-1}\\to+\\infty$, $\\frac{\\ln x}{x}\\to0$.",
          "ans": "$\\lim_{+\\infty}f=+\\infty$"
        },
        {
          "q": "II.1.c",
          "b": "0,5",
          "tech": "$\\frac{e^{x-1}}{x}\\to+\\infty$ (croissance comparée).",
          "ans": "branche parabolique (axe $Oy$)"
        },
        {
          "q": "II.2.a",
          "b": "0,5",
          "tech": "Dériver et factoriser.",
          "ans": "$f'(x)=\\frac{h(x)-g(x)}{x^2}$ ✓"
        },
        {
          "q": "II.2.b",
          "b": "0,75",
          "tech": "Signe $f'$ = signe $(h-g)$ ; min en $x=1$.",
          "ans": "$f\\searrow]0,1]$, $f\\nearrow[1,+\\infty[$ ; $f(1)=1$"
        },
        {
          "q": "II.2.c",
          "b": "0,5",
          "tech": "Minimum $f\\ge f(1)=1$.",
          "ans": "$e^{x-1}\\ge1+\\frac{\\ln x}{x}$ ✓"
        },
        {
          "q": "II.3",
          "b": "0,5",
          "tech": "TVI sur $k(x)=f(x)-x$, $k(\\frac12)>0$, $k(2)>0$.",
          "ans": "$\\exists!\\,\\alpha\\in]\\tfrac12,2[$"
        },
        {
          "q": "II.4.a",
          "b": "0,5",
          "tech": "$\\varphi$ continue strictement croissante sur $[1,+\\infty[$.",
          "ans": "bijection, $J=[1,+\\infty[$"
        },
        {
          "q": "II.4.b",
          "b": "0,25",
          "tech": "Théorème de la bijection.",
          "ans": "$\\varphi^{-1}$ strictement croissante"
        },
        {
          "q": "III.1",
          "b": "0,5",
          "tech": "Récurrence + monotonie de $\\varphi^{-1}$.",
          "ans": "$1<u_n<\\alpha\\ \\forall n$"
        },
        {
          "q": "III.2",
          "b": "0,5",
          "tech": "$\\varphi^{-1}(x)\\ge x\\Rightarrow u_{n+1}\\ge u_n$.",
          "ans": "$(u_n)$ croissante"
        },
        {
          "q": "III.3",
          "b": "0,75",
          "tech": "Croissante + majorée ; point fixe $\\varphi(\\ell)=\\ell$.",
          "ans": "$\\lim u_n=\\alpha$"
        }
      ]
    }
  ],
  "conseils": {
    "titre": "Remarques & conseils de correction",
    "blocs": [
      {
        "t": "Questions-pivots",
        "c": "Corriger d'abord les pivots qui débloquent les déductions : Exo 1·1.a (produit vectoriel), Exo 4·I.1.a (signe de $h-g$ → réutilisé au tableau de variation du Problème), Problème·II.2.a ($f'$)."
      },
      {
        "t": "Résultats donnés",
        "c": "Plusieurs résultats figurent dans l'énoncé ($p(A)=\\frac{14}{165}$, $r=3\\sqrt3$, $E(X)=\\frac6{11}$). Points accordés seulement si la démarche est présente ; résultat seul recopié = 0."
      }
    ],
    "erreurs": [
      "Exo 1 : signe du produit vectoriel ; confusion $d(\\Omega,\\text{plan})$ et rayon $R$.",
      "Exo 2 : $\\arg(d)=\\frac{\\pi}{12}$ et non $\\frac{\\pi}{6}$ — vérifier la cohérence demandée.",
      "Exo 3 : $\\binom23=0$ oublié ; tirage simultané ⇒ combinaisons.",
      "Problème III : oubli de la majoration OU de la croissance pour conclure."
    ],
    "strategie": "Corriger par question sur tout le paquet (pas copie par copie). Valider d'abord la colonne « Réponse », puis scanner la technique. Erreur de calcul isolée non propagée : $-0,25$ max, ne pas re-pénaliser les conséquences justes."
  }
};
