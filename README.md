# Murrayline Fencing · Wagga Wagga one-page website

Extract the archive and open index.html in a browser. The site uses static HTML, local images and fonts, CSS and vanilla JavaScript. It can also be hosted from the extracted folder with index.html as the entry page.

## Files

| Location | Purpose |
| --- | --- |
| index.html | Single-page site and Australian English copy |
| assets/images | Fifteen image assets with two smaller responsive hero variants |
| assets/fonts | Local Noto fonts and licence |
| style | Palette, typography and responsive layout |
| animation | Motion and scroll behaviour with reduced-motion support |
| apps | Menu, material tabs, gallery, quote form and settings |

The palette draws from the supplied artwork. Inky navy frames the panoramic hero and illustrated gallery, terracotta marks the primary actions, and warm concrete and soft steel-blue support text and the quote flow.

## Contact and quotes

The working branding is Murrayline Fencing and the target is Wagga Wagga, NSW. Confirm the client's public business details and service coverage before launch. The project and workshop images are AI-generated illustrations. The gallery and workshop sections identify them as such, and no street address from a generated scene is used.

Set the client's public phone and email in apps/site-config.js to display tap-to-call and email links. Quote buttons open the same two-step form in a dialog. When the dialog is closed, the form returns to its page section with its contents. The inline form also works directly from the #quote anchor.

With blank contact settings, the form downloads a local text request. Add an email address to offer a draft in the visitor's mail app. With a quoteEndpoint configured, the form submits directly to that endpoint instead. The endpoint must accept multipart POST fields name, location, phone, email, service, length and details. Set acceptQuotePhotos to true only if the endpoint accepts JPG, PNG and WebP files under the repeated photos field. Use HTTP or HTTPS when testing the connected form. A cross-origin endpoint must allow the site origin and send a successful HTTP response only for accepted enquiries. Keep credentials and API keys server-side.
