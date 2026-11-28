// 与本地 DroidNet 服务通信（设备文件读写、硬件控制），以及扩展文件选择器。

//prettier-ignore
export class EventEmitter{constructor(){this._listeners={}}on(event,fn){(this._listeners[event]=this._listeners[event]||[]).push(fn);return this}off(event,fn){const list=this._listeners[event];if(list)this._listeners[event]=list.filter(cb=>cb!==fn);return this}emit(event,...args){(this._listeners[event]||[]).forEach(fn=>fn(...args))}}

export class DroidNetClient{constructor({baseUrl='http://127.0.0.1:1145',token}={}){this.baseUrl=baseUrl.replace(/\/+$/,'');this.token=token}async _request(method,path,body,rawResponse=false){const url=`${this.baseUrl}${path}`;const headers={};if(this.token){headers['Authorization']=`Bearer ${this.token}`}if(body!==undefined&&!(body instanceof FormData)){headers['Content-Type']='application/json'}const options={method,headers};if(body!==undefined){options.body=(body instanceof FormData)?body:JSON.stringify(body)}const res=await fetch(url,options);if(rawResponse)return res;const json=await res.json();if(!json.ok)throw new Error(json.error||'Request failed');return json.data}async ping(){return this._request('GET','/api/ping')}async auth(){return this._request('GET','/api/auth')}fs={list:async(path)=>this._request('GET',`/api/fs/list?path=${encodeURIComponent(path)}`),read:async(path)=>{const res=await this._request('GET',`/api/fs/read?path=${encodeURIComponent(path)}`,undefined,true);return res.arrayBuffer()},info:async(path)=>this._request('GET',`/api/fs/info?path=${encodeURIComponent(path)}`),write:async(path,content)=>this._request('POST','/api/fs/write',{path,content}),create:async(path,isDir)=>this._request('POST','/api/fs/create',{path,isDir}),copy:async(src,dst)=>this._request('POST','/api/fs/copy',{src,dst}),move:async(src,dst)=>this._request('POST','/api/fs/move',{src,dst}),rename:async(path,newName)=>this._request('POST','/api/fs/rename',{path,newName}),delete:async(path)=>this._request('DELETE',`/api/fs/delete?path=${encodeURIComponent(path)}`),};hw={gamepads:async()=>this._request('GET','/api/hw/gamepads'),audio:{getVolume:async(stream='music')=>this._request('GET',`/api/hw/audio/volume?stream=${stream}`),setVolume:async(stream='music',percent)=>this._request('POST','/api/hw/audio/volume',{stream,percent}),play:async(base64,{sampleRate=44100,channelConfig=12,encoding=2,leftVolume=1.0,rightVolume=1.0,}={})=>this._request('POST','/api/hw/audio/play',{base64,sampleRate,channelConfig,encoding,leftVolume,rightVolume}),stop:async()=>this._request('POST','/api/hw/audio/stop'),},cameras:async()=>this._request('GET','/api/hw/cameras'),info:async()=>this._request('GET','/api/hw/info'),apps:async()=>this._request('GET','/api/hw/apps'),};sys={status:async()=>this._request('GET','/api/sys/status'),permissions:async()=>this._request('GET','/api/sys/permissions'),requestPermission:async(type)=>this._request('POST','/api/sys/permission',{type}),intent:async(action,uri,packageName='')=>this._request('POST','/api/sys/intent',{action,uri,packageName}),launch:async(packageName)=>this._request('POST','/api/sys/launch',{packageName}),};_buildWsUrl(path){const url=new URL(path,this.baseUrl.replace(/^http/,'ws'));if(this.token)url.searchParams.set('token',this.token);return url.toString()}connectGamepad(){const ws=new WebSocket(this._buildWsUrl('/ws/gamepad'));const stream=new GamepadStream(ws);return stream}connectMic(){const ws=new WebSocket(this._buildWsUrl('/ws/mic'));ws.binaryType='arraybuffer';const stream=new BinaryStream(ws);return stream}connectCamera(){const ws=new WebSocket(this._buildWsUrl('/ws/camera'));ws.binaryType='arraybuffer';const stream=new BinaryStream(ws);return stream}}

export function selectFileFromDevice(client) {
    return new Promise((resolve, reject) => {
        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.5); z-index:9999; display:flex; align-items:center; justify-content:center; font-family:sans-serif;';
        const panel = document.createElement('div');
        panel.style.cssText = 'width:90vw; height:85vh; max-width:600px; background: #522093; border-radius:12px; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 10px 40px rgba(0,0,0,0.3);';
        overlay.appendChild(panel);
        const header = document.createElement('div');
        header.style.cssText = 'padding:12px 16px; display:flex; align-items:center; justify-content:space-between; background: #9a4cff;';
        const pathDisplay = document.createElement('div');
        pathDisplay.style.cssText = 'font-size:13px; color: #fff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:1; margin-right:8px;';
        const btnGroup = document.createElement('div');
        btnGroup.style.cssText = 'display:flex; gap:8px;';
        const btnUp = document.createElement('button');
        btnUp.textContent = '⬆ 上级';
        btnUp.style.cssText = 'border:none; background: #522093; padding:4px 10px; border-radius:6px; cursor:pointer; font-size:13px;';
        const btnClose = document.createElement('button');
        btnClose.textContent = '✕';
        btnClose.style.cssText = 'border:none; background: #522093; color: #fff; width:28px; height:28px; border-radius:50%; cursor:pointer; font-size:16px; line-height:1; display:flex; align-items:center; justify-content:center;';
        btnGroup.appendChild(btnUp);
        btnGroup.appendChild(btnClose);
        header.appendChild(pathDisplay);
        header.appendChild(btnGroup);
        panel.appendChild(header);
        const listContainer = document.createElement('div');
        listContainer.style.cssText = 'flex:1; overflow-y:auto; padding:8px 16px;';
        panel.appendChild(listContainer);
        const status = document.createElement('div');
        status.style.cssText = 'text-align:center; padding:20px; color: #fff; display:none;';
        listContainer.appendChild(status);
        document.body.appendChild(overlay);
        const rootPath = '/storage/emulated/0';
        let currentPath = rootPath;
        let currentItems = [];
        let resolved = false;

        function cleanup() {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay)
        }

        function cancel() {
            if (resolved) return;
            resolved = true;
            cleanup();
            resolve(null)
        }
        async function loadPath(path) {
            try {
                status.style.display = 'block';
                status.textContent = '加载中...';
                listContainer.querySelectorAll('.file-item').forEach(el => el.remove());
                const items = await client.fs.list(path);
                currentItems = items;
                currentPath = path;
                pathDisplay.textContent = path;
                renderItems(items);
                status.style.display = 'none'
            } catch (e) {
                status.textContent = '加载失败: ' + e.message + '\n请检查DroidNet运行状态';
                status.style.display = 'block';
                return false;
            }
        }

        function renderItems(items) {
            listContainer.querySelectorAll('.file-item').forEach(el => el.remove());
            if (!items || items.length === 0) {
                status.textContent = '此目录为空';
                status.style.display = 'block';
                return
            }
            status.style.display = 'none';
            const dirs = items.filter(f => f.isDir).sort((a, b) => a.name.localeCompare(b.name));
            const files = items.filter(f => f.isFile).sort((a, b) => a.name.localeCompare(b.name));
            const sorted = [...dirs, ...files];
            sorted.forEach(item => {
                const row = document.createElement('div');
                row.className = 'file-item';
                row.style.cssText = 'display:flex; align-items:center; padding:10px 4px; border-bottom:1px solid #f0f0f0; cursor:pointer; transition: background 0.1s; color: #fff;';
                const icon = document.createElement('span');
                icon.textContent = item.isDir ? '📁' : '📄';
                icon.style.cssText = 'margin-right:12px; font-size:20px;';
                const name = document.createElement('span');
                name.textContent = item.name;
                name.style.cssText = 'flex:1; font-size:14px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;';
                const size = document.createElement('span');
                size.style.cssText = 'margin-left:12px; font-size:12px; color: #fff; white-space:nowrap;';
                if (item.isFile) {
                    size.textContent = formatSize(item.size)
                }
                row.appendChild(icon);
                row.appendChild(name);
                row.appendChild(size);
                row.addEventListener('click', async () => {
                    if (item.isDir) {
                        loadPath(item.path)
                    } else {
                        if (resolved) return;
                        resolved = true;
                        status.textContent = '读取文件中...';
                        status.style.display = 'block';
                        try {
                            const content = await client.fs.read(item.path);
                            const decoder = new TextDecoder('utf-8');  // 默认就是 UTF-8，可按需指定编码
                            const text = decoder.decode(content);
                            cleanup();
                            resolve({
                                name: item.name,
                                path: item.path,
                                content: text,
                                text,
                            })
                        } catch (e) {
                            status.textContent = '读取失败: ' + e.message;
                            status.style.display = 'block';
                            resolved = false
                        }
                    }
                });
                listContainer.insertBefore(row, status)
            })
        }

        function formatSize(bytes) {
            if (!bytes) return '';
            const units = ['B', 'KB', 'MB', 'GB'];
            let i = 0;
            let size = bytes;
            while (size >= 1024 && i < units.length - 1) {
                size /= 1024;
                i++
            }
            return size.toFixed(i > 0 ? 1 : 0) + ' ' + units[i]
        }
        btnUp.addEventListener('click', async () => {
            const parts = currentPath.replace(/\/+$/, '').split('/');
            parts.pop();
            const parent = parts.join('/') || '/';
            await loadPath(parent);
            if (currentPath === rootPath)
                btnUp.style.display = 'none';
            else btnUp.style.display = 'block';
        });
        btnClose.addEventListener('click', cancel);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) cancel()
        });
        const keyHandler = (e) => {
            if (e.key === 'Escape') cancel()
        };
        document.addEventListener('keydown', keyHandler);
        const originalCleanup = cleanup;
        cleanup = () => {
            document.removeEventListener('keydown', keyHandler);
            originalCleanup()
        };
        loadPath(rootPath);
    })
}

export const dnc = new DroidNetClient({ baseUrl: "http://127.0.0.1:1145" });
