/*
  Site settings for RKS Global Logistics. Edit the values below and redeploy; nothing else needs to change.

  customerPortal / agentPortal : where the portal buttons go. Every portal link on every page reads this
                                 when the page loads. (The HTML also carries the same address as a fallback
                                 for visitors with JavaScript off; see README for the one-line replace.)
  enquiryEmail                 : where enquiries go while no form service is connected.
  formEndpoint                 : leave empty for now. While it is empty, the contact form opens the visitor's
                                 email app with the enquiry filled in, addressed to enquiryEmail.
                                 To receive enquiries directly instead, paste the POST URL of a form service
                                 (for example Formspree, Web3Forms, Basin) or of your own API route. The form
                                 is sent as multipart form data and a 2xx reply counts as success.
*/
window.SITE_CONFIG = {
  "customerPortal": "https://rks.shippingdesk.in",
  "enquiryEmail": "pricing@rks-global.com",
  "formEndpoint": ""
};
