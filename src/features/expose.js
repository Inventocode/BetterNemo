import { getBlockDefine } from "../core/utils.js";
import { installExt } from "../features/install.js";

    window._t = {
        _testMethods: {},
        getBlockDefine: getBlockDefine,
        newBlock: blockId => {
            const newBlock = Blockly.mainWorkspace.new_block(blockId);
            (newBlock.init_svg(), newBlock.render());
        },
        testMethod: method => {
            const testID = String(Math.floor(Math.random()*899999)+100000);
            _t._testMethods[testID] = method;
            installExt(`
const utils = require("utils");
exports.extension = {
    type: "TEST_${testID}",
    title: "${testID}",
    icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAADTklEQVR4AexYy1HcQBB90m4AdgaQAb6bNcrAKuw7ZAARGCIAR2B8dlGyIxC1y91kYGdg7gjk1z3gXX1Wms/uuig0Na3SdE+/ntejGUkT45mXgcD/nsBhBoYZCMzA8AgFJjDYfT0zkOVbuJweILs+U7mcHiHLXwWPtgVg9QSy6Rkw/oU4+gKURypxJLo/UFvLKAJUcYBv0zWb5UDEQWNJoS27JrElZg/16ghks0+Mv0fpqSUfLe3b08/OvDoCQEfmUSskUdP4Nu0JZPkOF2b7YhQb4LBIoy18y5uzJQtdF/+saUN7sSeAcc6FKYsxb+4oYxn8FUO4CLsvVBm8iSFrJFuwdN46EMANTNmBBNKARoF094qSOMnHRMgaAMViggBiQ8pTLLnvlLjTWjEWKZtPwAzEgBqY2pCqGMSqDF5jWaHaE0iTW6BIiLpAYvQTsnWGCIhRHTxnMmEsRrKo9gQErEGCixGQBRcgigEWJoYJ0hhsWVY3AgIqAYriWG77pfwNiKA/o4Ip2HAr7gTs8bmwJ9tIKQCzi7UUBwJriR8MOhAITmEgwAuYAfmGz2Yl9/u5jPXFE5i7mrtg1uNI7Fq3etNiBiLZ4+t+m2q/7wtkQaA4JMhJVaILtldco3MC1uLcJ9R11n4CaXLDj7TTiuDutBPVy3j3uRIj3WXMhC/CbrB+Au3+/W/Wdr8urRemHwF95esnQteAHGzEUkwHl8eufgTUOZ5/z2s75BJ/9/WOfR1R3H319m04lj8aKkuFP4Hx+J1ljL5ufPaL3sW6DMSPgJy0AbLlYQWF/9OjnP/ZWz5Y7gSy6YH5uddwtyiK5PGbXxX2Fy5clLL30yXi4P1IuBHQ4xM5JmRMU1Poz/n9GzZlRvg48K67Sp8T/U9IJ/JjJH708CNhT0AObOU04t/5T3nIF4/ZiWQLlBcPim08UI9IMmtsHBpniD801Ikt3X1Nv/mLUP3gTcKewP2IJxHg8wopksHm54QQ2Z9cIH17DDMw6Qtmm23qxGY01avpOyfxMNqrdljesifwYSJ79Ylm2ARcjupjEcyH0jxSy4i24NoTEGcJ4gAuLk6yPzmvzJyFsxsBC8BNd1kPgQ2yGAhsMNmtoYYZaE3LBpXPfgb+AgAA//9+2zY1AAAABklEQVQDAMAwNXAWcNNyAAAAAElFTkSuQmCC",
    color: "#00AFC3",
    methods: [{
        type: "test",
        message0: "test block ${testID}",
        args0: [],
        function: _t._testMethods["${testID}"],
    }],
    events: [],
    toolbox: [
        { type: "method", block: "test" },
    ],
};
`);
        }
    };
