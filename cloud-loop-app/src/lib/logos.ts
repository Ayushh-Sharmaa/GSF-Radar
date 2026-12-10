/**
 * Unified official brand logo resolver for Events, Jobs, Internships, and Programs.
 * Uses genuine official brand vector SVGs in /public/logos/ (Simple Icons + official Google/Microsoft marks)
 * and falls back to official website favicons (128px) for all other organizations.
 */

const LOCAL_LOGO_MAP: Array<[RegExp, string]> = [
  [/google|gemini|deepmind|gcp/i, "/logos/google.svg"],
  [/microsoft|azure/i, "/logos/microsoft.svg"],
  [/aws|amazon web services/i, "/logos/aws.svg"],
  [/prime\s*video/i, "/logos/primevideo.svg"],
  [/ibm/i, "/logos/ibm.svg"],
  [/adobe/i, "/logos/adobe.png"],
  [/\bey\b|ernst/i, "/logos/ey.svg"],
  [/citi/i, "/logos/citi.svg"],
  [/pepsi|pep\s*agro/i, "/logos/pepsico.svg"],
  [/loreal|l'oréal|l’oréal|women for worth|aspire for her/i, "/logos/loreal.svg"],
  [/maersk/i, "/logos/maersk.svg"],
  [/honeywell/i, "/logos/honeywell.svg"],
  [/sbi\s*life/i, "/logos/sbilife.svg"],
  [/tata/i, "/logos/tata.svg"],
  [/\btcs\b/i, "/logos/tcs.svg"],
  [/infosys/i, "/logos/infosys.svg"],
  [/wipro/i, "/logos/wipro.svg"],
  [/accenture/i, "/logos/accenture.svg"],
  [/nvidia/i, "/logos/nvidia.svg"],
  [/apple/i, "/logos/apple.svg"],
  [/cisco/i, "/logos/cisco.svg"],
  [/\bhp\b|hewlett/i, "/logos/hp.svg"],
  [/unstop/i, "/logos/unstop.svg"],
  [/hackerrank/i, "/logos/hackerrank.svg"],
  [/boeing/i, "/logos/boeing.svg"],
  [/siemens/i, "/logos/siemens.svg"],
  [/stripe/i, "/logos/stripe.svg"],
  [/github/i, "/logos/github.svg"],
  [/ieee/i, "/logos/ieee.svg"],
  [/naukri/i, "/naukri-logo.png"],
];

const ORG_DOMAIN_MAP: Array<[RegExp, string]> = [
  [/wemakedevs/i, "wemakedevs.org"],
  [/amazon/i, "amazon.com"],
  [/cadence/i, "cadence.com"],
  [/swiss\s*re/i, "swissre.com"],
  [/empower/i, "empower.com"],
  [/alter\s*office/i, "thealteroffice.com"],
  [/aicte|datatech/i, "aicte-india.org"],
  [/mellow\s*vault/i, "cutshort.io"],
  [/convergence\s*india|smart\s*cities\s*india|exhibitions\s*india/i, "convergenceindia.org"],
  [/beastlife/i, "beastlife.in"],
  [/aws|amazon web services/i, "aws.amazon.com"],
  [/prime\s*video/i, "primevideo.com"],
  [/ibm/i, "ibm.com"],
  [/\bey\b|ernst/i, "ey.com"],
  [/adobe/i, "adobe.com"],
  [/deloitte/i, "deloitte.com"],
  [/citi/i, "citi.com"],
  [/pepsi|pep\s*agro/i, "pepsico.com"],
  [/mondelez|mondelēz/i, "mondelezinternational.com"],
  [/sbi\s*life/i, "sbilife.co.in"],
  [/loreal|l'oréal|l’oréal|women for worth|aspire for her/i, "loreal.com"],
  [/gresbond|kajaria/i, "kajariaceramics.com"],
  [/whosthat360/i, "whosthat360.com"],
  [/atlas\s*skilltech|atlas\s*university/i, "atlasuniversity.edu.in"],
  [/devfolio/i, "devfolio.co"],
  [/maersk/i, "maersk.com"],
  [/mathworks/i, "mathworks.com"],
  [/honeywell/i, "honeywell.com"],
  [/optum/i, "optum.com"],
  [/harman/i, "harman.com"],
  [/commvault/i, "commvault.com"],
  [/cgi/i, "cgi.com"],
  [/tower\s*research/i, "tower-research.com"],
  [/simple\s*energy/i, "simpleenergy.in"],
  [/cornerstone/i, "cornerstoneondemand.com"],
  [/assa\s*abloy/i, "assaabloy.com"],
  [/ascendion/i, "ascendion.com"],
  [/aspentech/i, "aspentech.com"],
  [/aurora\s*energy/i, "auroraer.com"],
  [/synoptek/i, "synoptek.com"],
  [/vertiv/i, "vertiv.com"],
  [/johnson\s*controls/i, "johnsoncontrols.com"],
  [/ge\s*appliances|haier/i, "geappliances.com"],
  [/luma|founders connect|founders & creators/i, "luma.com"],
  [/nymble/i, "thenymble.com"],
  [/tech4hack|growth-loop/i, "growth-loop.in"],
  [/aethos/i, "aethos.eu.cc"],
];

export function resolveProviderDomain(orgName: string, explicitDomain?: string): string {
  const trimmed = explicitDomain?.trim();
  if (trimmed && trimmed.includes(".")) {
    return trimmed;
  }

  for (const [pattern, domain] of ORG_DOMAIN_MAP) {
    if (pattern.test(orgName)) {
      return domain;
    }
  }

  const clean = orgName.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `${clean || "google"}.com`;
}

export function getProviderLogoUrl(orgName: string, explicitDomain?: string): string {
  for (const [pattern, localPath] of LOCAL_LOGO_MAP) {
    if (pattern.test(orgName)) {
      return localPath;
    }
  }

  const domain = resolveProviderDomain(orgName, explicitDomain);
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}
