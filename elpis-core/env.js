module.exports = () => {
  // unset _ENV means local, so isXxx must go through get()
  const get = () => process.env._ENV ?? "local";
  return {
    isLocal: () => get() === "local",
    isBeta: () => get() === "beta",
    isProduction: () => get() === "production",
    get,
  };
};
