const assetLinks = (req, res) => {
  // Replace sha256_cert_fingerprints with the value from your Android APK (generated via PWABuilder)
  const links = [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.maringhymnofpraise.twa",
        sha256_cert_fingerprints: [
          "REPLACE_WITH_YOUR_SHA256_FINGERPRINT"
        ],
      },
    },
  ];

  res.setHeader("Content-Type", "application/json");
  res.json(links);
};

module.exports = { assetLinks };
