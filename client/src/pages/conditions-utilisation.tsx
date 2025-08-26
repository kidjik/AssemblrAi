import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ChevronLeft } from "lucide-react";

export default function ConditionsUtilisation() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-app-bg to-app-bg/80 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ChevronLeft className="w-4 h-4" />
              Retour à l'accueil
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-app-dark">Conditions d'utilisation</h1>
        </div>

        {/* Terms Content */}
        <div className="bg-white rounded-lg shadow-lg p-8 space-y-8">
          <div className="border-b pb-4">
            <h2 className="text-2xl font-semibold text-app-dark mb-2">Conditions d'utilisation pour AssemblrAI</h2>
            <p className="text-gray-600">Dernière mise à jour : 26 août 2025</p>
            <p className="text-sm text-gray-500 mt-2 italic">
              Les parties ont expressément exigé que les présentes conditions d'utilisation et tous les documents connexes soient rédigés en anglais.
              The parties have expressly requested that these Terms of Service and all related documents be drawn up in English.
            </p>
          </div>

          <div className="prose prose-gray max-w-none">
            <p className="text-gray-700 leading-relaxed">
              Bienvenue chez AssemblrAI ! Les présentes conditions d'utilisation (« Conditions ») constituent un accord juridique contraignant entre vous et ASSEMBLRAI (« AssemblrAI », « nous », « notre » ou « nos »), 
              une société basée dans la province de Québec, Canada. Ces Conditions régissent votre accès et votre utilisation du site Web, des applications et des services d'AssemblrAI (collectivement, le « Service »).
            </p>

            <p className="text-gray-700 leading-relaxed">
              Notre Politique de confidentialité, qui décrit comment nous collectons et utilisons vos informations personnelles, fait partie de ces Conditions et peut être consultée 
              <Link href="/politique-confidentialite" className="text-app-primary hover:underline ml-1">ici</Link>.
            </p>

            <p className="text-gray-700 leading-relaxed font-medium">
              En créant un compte, en vous abonnant ou en utilisant notre Service, vous acceptez d'être lié par ces Conditions et notre Politique de confidentialité.
            </p>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">1. Le Service AssemblrAI</h3>
              <p className="text-gray-700 leading-relaxed">
                AssemblrAI est une plateforme conçue pour rendre le monde physique plus exploitable. Notre Service utilise une technologie de balayage alimentée par l'IA pour aider les utilisateurs à identifier les objets physiques. 
                Basé sur cette identification, le Service fournit l'accès à notre bibliothèque propriétaire de guides (« Contenu AssemblrAI ») et peut également fournir des liens vers des détaillants et du contenu tiers (« Liens tiers »). 
                Le Service est également une plateforme communautaire, permettant aux utilisateurs de contribuer leur propre contenu et d'aider à améliorer notre IA.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">2. Admissibilité et comptes d'utilisateur</h3>
              <p className="text-gray-700 leading-relaxed">
                Vous devez avoir au moins 18 ans ou l'âge de la majorité légale dans votre juridiction pour créer un compte et utiliser le Service. 
                Vous acceptez de fournir des informations exactes et de garder votre mot de passe de compte sécurisé. Vous êtes responsable de toutes les activités qui se produisent sous votre compte.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">3. Abonnements, frais et paiement</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-app-dark mb-2">3.1. Niveaux de service</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Nous pouvons offrir un niveau gratuit avec un accès limité et plusieurs niveaux d'abonnement payants (« Abonnement ») avec des fonctionnalités améliorées.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">3.2. Facturation et renouvellement automatique</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Les abonnements sont facturés de manière récurrente (par exemple, mensuellement). Votre Abonnement sera automatiquement renouvelé à la fin de chaque cycle de facturation 
                    à moins que vous ne l'annuliez par le biais de vos paramètres de compte avant la fin de la période actuelle. En vous abonnant, vous nous autorisez à facturer votre méthode de paiement 
                    pour la période de renouvellement. Tous les frais sont cotés en dollars canadiens (CAD) sauf indication contraire.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">3.3. Annulations et remboursements</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Vous pouvez annuler votre Abonnement à tout moment par le biais de vos paramètres de compte. L'annulation prendra effet à la fin du cycle de facturation actuel. 
                    Les frais d'abonnement ne sont pas remboursables, sauf si requis par la loi applicable dans votre juridiction.
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">4. Avis pour les consommateurs du Québec</h3>
              <p className="text-gray-700 leading-relaxed">
                Si vous êtes un consommateur résidant au Québec et utilisant le Service, veuillez noter que certaines dispositions de ces Conditions peuvent être modifiées ou rendues 
                inapplicables par la Loi sur la protection du consommateur du Québec. Par exemple, la Loi peut affecter les dispositions relatives à l'exclusion de garanties et à la limitation de responsabilité. 
                De telles dispositions ne vous seront appliquées que dans la mesure maximale permise par la Loi.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">5. Contenu et propriété intellectuelle</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-app-dark mb-2">5.1. Contenu AssemblrAI</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Le Service contient du contenu créé par AssemblrAI, y compris des vidéos, du texte et des graphiques (« Contenu AssemblrAI »). Nous possédons tous les droits de propriété intellectuelle 
                    sur le Contenu AssemblrAI et le Service lui-même. Nous vous accordons une licence limitée, non exclusive et non transférable pour accéder au Contenu AssemblrAI 
                    pour votre usage personnel et non commercial.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">5.2. Liens tiers</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Pour votre commodité, notre Service peut fournir des liens vers des sites Web et du contenu tiers (« Liens tiers »). Notre système est conçu pour d'abord rechercher 
                    le Contenu AssemblrAI disponible et peut fournir des Liens tiers comme solution de rechange. Nous ne sommes pas responsables et n'approuvons aucun Lien tiers 
                    ou contenu (voir Avis de non-responsabilité à la Section 9).
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">5.3. Contenu généré par l'utilisateur (CGU)</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Vous pouvez être en mesure de soumettre votre propre contenu, y compris des vidéos, des commentaires et des avis (« CGU »). Vous conservez la propriété de votre CGU, mais vous en êtes seul responsable. 
                    En soumettant du CGU, vous accordez à AssemblrAI une licence mondiale, non exclusive, libre de redevances, perpétuelle, sous-licenciable et transférable d'utiliser, reproduire, distribuer, 
                    modifier, afficher et exécuter le CGU en relation avec le Service.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">5.4. Soumissions d'entraînement de l'IA</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Lorsque vous fournissez des commentaires ou des corrections à notre scanner IA, ces soumissions sont considérées comme du CGU. Vous nous accordez le droit d'utiliser ces données pour améliorer 
                    nos modèles d'IA propriétaires et le Service global.
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">6. Violation du droit d'auteur et politique DMCA</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                AssemblrAI respecte les droits de propriété intellectuelle d'autrui. Nous répondons aux avis de violation présumée du droit d'auteur qui respectent la loi applicable. 
                Si vous croyez que votre œuvre a été copiée d'une manière qui constitue une violation du droit d'auteur, veuillez fournir à notre Agent de droit d'auteur les informations 
                requises par le Digital Millennium Copyright Act (DMCA) des États-Unis, qui comprend :
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Une signature du propriétaire du droit d'auteur ou de la personne autorisée.</li>
                <li>Une description de l'œuvre protégée par le droit d'auteur.</li>
                <li>Une description de l'emplacement du matériel contrefaisant.</li>
                <li>Vos informations de contact.</li>
                <li>Une déclaration de bonne foi que l'utilisation n'est pas autorisée.</li>
                <li>Une déclaration, sous peine de parjure, que l'information est exacte et que vous êtes autorisé à agir.</li>
              </ul>
              <p className="text-gray-700 leading-relaxed mt-4">
                Notre Agent de droit d'auteur désigné peut être joint à : 
                <a href="mailto:hello@assemblrai.ca" className="text-app-primary hover:underline ml-1">hello@assemblrai.ca</a>
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">7. Confidentialité</h3>
              <p className="text-gray-700 leading-relaxed">
                Votre confidentialité est importante pour nous. Notre Politique de confidentialité explique comment nous collectons, utilisons et partageons vos informations personnelles. 
                En utilisant le Service, vous acceptez la collecte et l'utilisation d'informations conformément à notre 
                <Link href="/politique-confidentialite" className="text-app-primary hover:underline ml-1">Politique de confidentialité</Link>.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">8. Conduite interdite</h3>
              <p className="text-gray-700 leading-relaxed">
                Vous acceptez de ne pas vous engager dans toute activité qui viole toute loi, porte atteinte à tout droit de tiers, est nuisible, frauduleuse ou trompeuse.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">9. Avis de non-responsabilité et prise en charge du risque</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-app-dark mb-2">9.1. Avis de non-responsabilité général</h4>
                  <p className="text-gray-700 leading-relaxed font-medium uppercase text-sm">
                    Sauf dans la mesure où cela peut être expressément prévu pour les consommateurs du Québec en vertu de la loi, le Service est fourni « tel quel » et « tel que disponible » sans garanties d'aucune sorte.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">9.2. Prise en charge du risque pour l'activité physique</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Notre Service fournit des informations liées à l'assemblage et à l'installation de meubles, qui sont des activités physiques avec des risques inhérents. 
                    <span className="font-medium uppercase">VOUS ÊTES SEUL RESPONSABLE DE VOS ACTIONS.</span> AssemblrAI n'est pas responsable des dommages matériels, des blessures personnelles, 
                    ou d'autres dommages qui peuvent résulter de votre utilisation d'informations obtenues par le Service. Utilisez toujours les outils et précautions de sécurité appropriés.
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">10. Limitation de responsabilité</h3>
              <p className="text-gray-700 leading-relaxed font-medium uppercase text-sm">
                Dans la mesure maximale permise par la loi (et sous réserve de la Loi sur la protection du consommateur du Québec pour les résidents du Québec), AssemblrAI ne sera pas responsable 
                de tout dommage indirect, accessoire, spécial, consécutif ou punitif. Notre responsabilité agrégée ne dépassera pas le plus élevé de cent dollars canadiens (100,00 $ CAD) 
                ou le montant que vous nous avez payé, le cas échéant, au cours des trois derniers mois.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">11. Indemnisation</h3>
              <p className="text-gray-700 leading-relaxed">
                Vous acceptez d'indemniser et de tenir AssemblrAI indemne de toute réclamation, responsabilité et dépense, y compris les frais juridiques, 
                qui découlent de votre utilisation du Service ou de votre violation de ces Conditions.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">12. Loi applicable et juridiction</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                Ces Conditions seront régies et interprétées conformément aux lois de la province de Québec et aux lois fédérales du Canada qui s'y appliquent.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Ce choix de loi ne vous prive pas de la protection qui vous est accordée par les dispositions auxquelles il ne peut être dérogé par accord en vertu de la loi 
                de votre lieu de résidence habituel. Dans la mesure permise par la loi, vous acceptez que toute procédure judiciaire soit intentée exclusivement devant les tribunaux compétents 
                situés dans le district judiciaire de Montréal, Québec.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">13. Dispositions générales</h3>
              <p className="text-gray-700 leading-relaxed">
                Ces Conditions, ainsi que la Politique de confidentialité, constituent l'accord complet entre vous et AssemblrAI. Si une disposition est jugée inapplicable, 
                les dispositions restantes demeureront pleinement en vigueur et de plein effet.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">14. Nous contacter</h3>
              <p className="text-gray-700 leading-relaxed">
                Si vous avez des questions sur ces Conditions, veuillez nous contacter à : 
                <a href="mailto:hello@assemblrai.ca" className="text-app-primary hover:underline ml-1">hello@assemblrai.ca</a>
              </p>
            </section>
          </div>

          {/* Footer */}
          <div className="border-t pt-8 text-center">
            <p className="text-gray-500 text-sm mb-4">
              En continuant à utiliser AssemblrAI, vous reconnaissez que vous avez lu, compris et accepté d'être lié par ces Conditions d'utilisation.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/politique-confidentialite">
                <Button variant="outline" size="sm">
                  Politique de confidentialité
                </Button>
              </Link>
              <Link href="/">
                <Button>
                  Retourner à AssemblrAI
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}