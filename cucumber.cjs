require("dotenv").config();

module.exports = {
  default: {
    paths: ["features/**/*.feature"],
    requireModule: ["tsx/cjs"],
    require: ["support/**/*.ts", "step-definitions/**/*.ts"],
    format: ["progress"],
    parallel: 0
  }
};
