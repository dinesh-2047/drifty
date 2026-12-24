export default function manifest() {
  return {
    name: "drifty — Thrift Different.",
    short_name: "drifty",
    description:
      "Curated one-of-one vintage, Y2K, and streetwear thrift fashion in India.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFDF5",
    theme_color: "#D4FF3F",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any maskable",
      },
    ],
  };
}

