// BN 与 CUELoader 之间的唯一通信总线（由 loader 创建、挂到 window）。

export const bridge = {
    WORK_EXT_DATA: null,
    _callbacks: {
        workExtDataLoaded: [],
    },
    _eventType: {
        workExtDataLoaded: "switch",
    },
    on: function (event, callback) {
        this._callbacks[event].push(callback);
    },
    emit: function (event) {
        for (const callback of this._callbacks[event]) {
            callback();
        }
    },
};
