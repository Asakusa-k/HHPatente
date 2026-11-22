import { index, layout, prefix, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  // "/" sends visitors to their browser's language.
  index("routes/language-redirect.tsx"),
  ...prefix(":lang", [
    layout("routes/site-layout.tsx", [
      index("routes/home.tsx"),
      route("patente/:licence", "routes/licence.tsx"),
      route("app", "routes/app-page.tsx"),
      route("books", "routes/books.tsx"),
      route("prices", "routes/prices.tsx"),
      route("italian-a2", "routes/italian-a2.tsx"),
      route("contact", "routes/contact.tsx"),
      route("404", "routes/not-found.tsx", { id: "not-found-page" }),
      route("*", "routes/not-found.tsx"),
    ]),
  ]),
] satisfies RouteConfig;
