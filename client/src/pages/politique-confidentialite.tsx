import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ChevronLeft } from "lucide-react";

export default function PolitiqueConfidentialite() {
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
          <h1 className="text-3xl font-bold text-app-dark">Politique de confidentialité</h1>
        </div>

        {/* Privacy Content */}
        <div className="bg-white rounded-lg shadow-lg p-8 space-y-8">
          <div className="border-b pb-4">
            <h2 className="text-2xl font-semibold text-app-dark mb-2">Politique de confidentialité d'AssemblrAI</h2>
            <p className="text-gray-600">Dernière mise à jour : 26 août 2025</p>
            <p className="text-sm text-gray-500 mt-2 italic">
              Les parties ont expressément exigé que cette politique de confidentialité et tous les documents connexes soient rédigés en anglais.
              The parties have expressly requested that this Privacy Policy and all related documents be drawn up in English.
            </p>
          </div>

          <div className="prose prose-gray max-w-none">
            <p className="text-gray-700 leading-relaxed">
              Chez AssemblrAI (« nous », « notre » ou « nos »), nous respectons votre vie privée et nous nous engageons à protéger vos informations personnelles. 
              Cette Politique de confidentialité explique comment nous collectons, utilisons, divulguons et protégeons vos informations lorsque vous utilisez 
              notre service (le « Service »), et les choix que vous avez concernant ces informations.
            </p>

            <p className="text-gray-700 leading-relaxed">
              En utilisant notre Service, vous acceptez la collecte et l'utilisation d'informations conformément à cette politique. 
              Cette Politique de confidentialité fait partie de nos 
              <Link href="/conditions-utilisation" className="text-app-primary hover:underline ml-1">Conditions d'utilisation</Link>.
            </p>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">1. Informations que nous collectons</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-app-dark mb-2">1.1. Informations que vous nous fournissez</h4>
                  <p className="text-gray-700 leading-relaxed">
                    • <strong>Informations de compte :</strong> Nom, adresse courriel, nom d'utilisateur et mot de passe
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    • <strong>Contenu utilisateur :</strong> Images que vous téléchargez, avis de produits, commentaires
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    • <strong>Informations de paiement :</strong> Traitées par des processeurs de paiement tiers sécurisés
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-app-dark mb-2">1.2. Informations collectées automatiquement</h4>
                  <p className="text-gray-700 leading-relaxed">
                    • <strong>Données d'utilisation :</strong> Comment vous interagissez avec notre Service
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    • <strong>Informations sur l'appareil :</strong> Type d'appareil, système d'exploitation, identificateurs uniques
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    • <strong>Données de localisation :</strong> Si vous accordez la permission, pour des recommandations de détaillants locaux
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">2. Comment nous utilisons vos informations</h3>
              <div className="space-y-2 text-gray-700">
                <p>• Fournir et maintenir notre Service</p>
                <p>• Traiter les demandes d'identification de produits via l'IA</p>
                <p>• Personnaliser votre expérience et fournir du contenu pertinent</p>
                <p>• Traiter les transactions et gérer les abonnements</p>
                <p>• Communiquer avec vous concernant votre compte et notre Service</p>
                <p>• Améliorer notre Service et développer de nouvelles fonctionnalités</p>
                <p>• Respecter les obligations légales</p>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">3. Partage de vos informations</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                Nous ne vendons pas vos informations personnelles. Nous pouvons partager vos informations dans les circonstances suivantes :
              </p>
              <div className="space-y-2 text-gray-700">
                <p>• <strong>Fournisseurs de services :</strong> Avec des tiers qui nous aident à exploiter notre Service</p>
                <p>• <strong>Partenaires commerciaux :</strong> Informations anonymisées pour améliorer les recommandations</p>
                <p>• <strong>Exigences légales :</strong> Si requis par la loi ou pour protéger nos droits</p>
                <p>• <strong>Transferts d'entreprise :</strong> En cas de fusion, acquisition ou vente d'actifs</p>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">4. Protection des données</h3>
              <p className="text-gray-700 leading-relaxed">
                Nous mettons en œuvre des mesures de sécurité appropriées pour protéger vos informations personnelles contre 
                l'accès non autorisé, l'altération, la divulgation ou la destruction. Cependant, aucune méthode de transmission 
                sur Internet ou méthode de stockage électronique n'est 100% sécurisée.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">5. Vos droits en matière de confidentialité</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-app-dark mb-2">5.1. Droits généraux</h4>
                  <div className="space-y-2 text-gray-700">
                    <p>• Accéder à vos informations personnelles</p>
                    <p>• Corriger des informations inexactes</p>
                    <p>• Supprimer vos informations personnelles</p>
                    <p>• Vous opposer au traitement de vos informations</p>
                    <p>• Demander la portabilité de vos données</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-app-dark mb-2">5.2. Droits spécifiques aux résidents du Canada</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Les résidents canadiens ont des droits supplémentaires sous la Loi sur la protection des renseignements personnels 
                    et les documents électroniques (LPRPDE) et les lois provinciales applicables sur la confidentialité.
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">6. Cookies et technologies de suivi</h3>
              <p className="text-gray-700 leading-relaxed">
                Nous utilisons des cookies et des technologies similaires pour améliorer votre expérience, analyser l'utilisation 
                et personnaliser le contenu. Vous pouvez contrôler les cookies par les paramètres de votre navigateur.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">7. Utilisateurs internationaux</h3>
              <p className="text-gray-700 leading-relaxed">
                Si vous accédez à notre Service depuis l'extérieur du Canada, veuillez noter que vos informations peuvent être 
                transférées vers, stockées et traitées au Canada, où nos serveurs sont situés et notre base de données centrale est exploitée.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">8. Conservation des données</h3>
              <p className="text-gray-700 leading-relaxed">
                Nous conservons vos informations personnelles aussi longtemps que nécessaire pour fournir notre Service et respecter 
                nos obligations légales. Lorsque vous supprimez votre compte, nous supprimerons ou anonymiserons vos informations personnelles.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">9. Utilisateurs mineurs</h3>
              <p className="text-gray-700 leading-relaxed">
                Notre Service n'est pas destiné aux personnes de moins de 18 ans. Nous ne collectons pas sciemment d'informations 
                personnelles d'enfants de moins de 18 ans.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">10. Modifications de cette politique</h3>
              <p className="text-gray-700 leading-relaxed">
                Nous pouvons mettre à jour cette Politique de confidentialité de temps à autre. Nous vous aviserons de tout changement 
                en publiant la nouvelle Politique de confidentialité sur cette page et en mettant à jour la date de « dernière mise à jour ».
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">11. Nous contacter</h3>
              <p className="text-gray-700 leading-relaxed">
                Si vous avez des questions sur cette Politique de confidentialité, veuillez nous contacter à : 
                <a href="mailto:hello@assemblrai.ca" className="text-app-primary hover:underline ml-1">hello@assemblrai.ca</a>
              </p>
            </section>
          </div>

          {/* Footer */}
          <div className="border-t pt-8 text-center">
            <p className="text-gray-500 text-sm mb-4">
              En continuant à utiliser AssemblrAI, vous reconnaissez que vous avez lu, compris et accepté cette Politique de confidentialité.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/conditions-utilisation">
                <Button variant="outline" size="sm">
                  Conditions d'utilisation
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