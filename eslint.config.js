import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs["recommended-latest"],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      "no-warning-comments": [
        "error",
        { terms: ["todo", "fixme"], location: "anywhere" },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@sito/dashboard-app",
              importNames: [
                "classNames",
                "Loading",
                "TableSelectionBar",
                "TextInput",
                "SortOrder",
                "Table",
                "useTableOptions",
                "TablePropsType",
                "BaseDto",
                "TranslationProvider",
                "TableOptionsProvider",
                "ColumnType",
                "FilterTypes",
                "Chip",
                "Option",
                "SelectInput",
                "AutocompleteInput",
                "State",
                "useTranslation",
                "CheckInput",
                "FiltersValue",
                "Badge",
                "ArrayChip",
                "RangeChip",
                "FileInput",
                "Dropdown",
              ],
              message:
                'Import @sito/dashboard symbols from "@sito/dashboard" directly (dashboard-app 1.0.0 drops the re-export).',
            },
          ],
        },
      ],
    },
  },
]);
