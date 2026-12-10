'use strict';

import Blockly from '../core/blockly_namespace.js';
import '../core/blocks.js';
import '../core/colours.js';
import '../core/constants.js';
import './vertical_extensions.js';

Blockly.Blocks.resources = Blockly.Blocks.resources || {};

Blockly.Blocks['resources_get'] = {
  /**
   * Block to get a resource.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.RESOURCES_GET,
      "tooltip": Blockly.Msg.RESOURCES_GET_TOOLTIP,
      "args0": [
        {
          "type": "input_value",
          "name": "RESOURCE_INPUT"
        }
      ],
      "extensions": ["colours_resources", "output_string"]
    });
  }
};

Blockly.Blocks['resources_resources_menu'] = {
  /**
   * "Resource [Resource]" Block Menu.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "RESOURCES_MENU",
          "options": [["", ""]]
        }
      ],
      "extensions": ["colours_resources", "output_string"]
    });
  }
};
