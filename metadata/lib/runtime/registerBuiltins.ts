import { registerComponent, isRegistered } from "./registry";
import { textDefinition } from "../../components/runtime/primitives/Text";
import { buttonDefinition } from "../../components/runtime/primitives/Button";
import { dividerDefinition, alertDefinition } from "../../components/runtime/primitives/Misc";
import { imageDefinition } from "../../components/runtime/primitives/Image";
import { stackDefinition } from "../../components/runtime/layout/Stack";
import { gridDefinition } from "../../components/runtime/layout/Grid";
import { cardDefinition, tabsDefinition } from "../../components/runtime/layout/CardTabs";
import { formDefinition } from "../../components/runtime/form/Form";
import {
  fieldInputDefinition,
  fieldTextareaDefinition,
  fieldSelectDefinition,
  fieldCheckboxDefinition,
} from "../../components/runtime/form/Fields";
import { tableDefinition } from "../../components/runtime/data/Table";
import { statCardDefinition } from "../../components/runtime/data/StatCard";
import { barChartDefinition } from "../../components/runtime/data/BarChart";

let registered = false;

export function registerBuiltins() {
  if (registered) return;
  registered = true;

  const all = [
    textDefinition,
    buttonDefinition,
    dividerDefinition,
    alertDefinition,
    imageDefinition,
    stackDefinition,
    gridDefinition,
    cardDefinition,
    tabsDefinition,
    formDefinition,
    fieldInputDefinition,
    fieldTextareaDefinition,
    fieldSelectDefinition,
    fieldCheckboxDefinition,
    tableDefinition,
    statCardDefinition,
    barChartDefinition,
  ];

  for (const def of all) {
    if (!isRegistered(def.type)) registerComponent(def);
  }
}
