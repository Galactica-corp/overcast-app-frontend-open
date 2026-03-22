/**
 * @see https://prettier.io/docs/configuration
 * @type {import("prettier").Config}
 */
export default {
  printWidth: 80,
  trailingComma: "es5",
  singleQuote: false,
  tabWidth: 2,
  semi: true,
  endOfLine: "auto",
  plugins: ["prettier-plugin-tailwindcss"],
};
