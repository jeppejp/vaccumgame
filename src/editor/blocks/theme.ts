import * as Blockly from "blockly/core";

const blockStyles = {
  start: { colourPrimary: "#5d5348" },
  action: { colourPrimary: "#1f6f78" },
  control: { colourPrimary: "#a4531c" },
  sensor: { colourPrimary: "#4a6a2f" },
  logic: { colourPrimary: "#7a4a86" },
};

function defineTheme(name: string, workspace: string, flyout: string) {
  return Blockly.Theme.defineTheme(name, {
    name,
    base: Blockly.Themes.Classic,
    startHats: true,
    blockStyles,
    fontStyle: { family: "system-ui, sans-serif", weight: "600", size: 12 },
    componentStyles: {
      workspaceBackgroundColour: workspace,
      flyoutBackgroundColour: flyout,
      flyoutOpacity: 1,
    },
  });
}

export const lightTheme = defineTheme("vacuum-light", "#faf6ef", "#f0e8da");
export const darkTheme = defineTheme("vacuum-dark", "#211e1b", "#2b2723");
