export default function documentInit(art, events) {
    events.proxy(document, 'mousemove', (event) => {
        art.emit('document:mousemove', event);
    });

    // 在 window 捕获阶段监听释放事件，避免宿主应用（如富文本编辑器）在捕获阶段吞掉 mouseup 导致进度条/音量条粘连。
    events.proxy(window, ['pointerup', 'pointercancel', 'mouseup', 'blur'], (event) => {
        art.emit('document:mouseup', event);
    }, true);
}
