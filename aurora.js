document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    const read = (key, fallback) => {
        try { return JSON.parse(localStorage.getItem('aurora-'+key)) ?? fallback; }
        catch { return fallback; }
    };
    function save(key, value) {
        try { localStorage.setItem('aurora-'+key, JSON.stringify(value)); return true; }
        catch { notify('本机存储已满，修改未保存'); return false; }
    }
    const paths = {
        home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
        star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
        knowledge:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
        files:'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM2 10h20',
        tasks:'M20 12v6q0 3-3 3H6q-3 0-3-3V7q0-3 3-3h9M8 11l4 4L22 4',
        tools:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17.5h7M17.5 14v7',
        games:'M8 6h8q4 0 5 5l1 6q-1 5-6-1H8q-5 6-6 1l1-6q1-5 5-5M6 11h4m-2-2v4m7-1h.2m2.5-2h.2',
        theme:'M12 2a10 10 0 1 0 0 20c6 0-1-7 5-7 8 0 6-13-5-13ZM7 10h.3m3-4h.3m5 1h.3m2 4h.3',
        settings:'M4 6h6m4 0h6M4 18h10m4 0h2M4 12h2m4 0h10M10 4v4m-4 2v4m8 2v4',
        cloud:'M6 18a5 5 0 0 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8Z',
        search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
        timer:'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM10 2h4m-2 8v4l3 1m3-7 2-2',
        memo:'M14 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-8M9 15l1-4 9-9 3 3-9 9Z',
        recent:'M3 11a9 9 0 1 1 2 7M2 5v6h6m4-4v6l3 2',
        plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18 18 6',play:'M7 4v16l13-8Z',
        pause:'M8 5v14m8-14v14',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
        reset:'M3 11a9 9 0 1 1 2 7M2 5v6h6',next:'M9 5l7 7-7 7',
        calendar:'M3 6h18v15H3ZM7 3v5m10-5v5M3 11h18',
        classic:'M3 4h18v16H3ZM9 4v16m0-9h12',music:'M9 17V6l12-3v12M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0m12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
    };
    const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>';
    const labels = {home:'首页',star:'常用网站',knowledge:'知识库',files:'云盘',tasks:'今日任务',tools:'工具箱',games:'小游戏',theme:'桌面外观',settings:'设置',cloud:'云同步',timer:'专注时钟',memo:'快速记录',recent:'最近使用',classic:'经典桌面',search:'全局搜索',music:'环境音',calendar:'日历'};
    function button(key, action=key, label=labels[key]) {
        return '<button type="button" data-act="'+action+'" aria-label="'+label+'" title="'+label+'">'+icon(key)+'</button>';
    }
    const buttons = keys => keys.split(' ').map(key=>button(key)).join('');
    const card = (key,controls,body) => '<section id="au-'+key+'"><h2>'+icon(key)+labels[key]+'<span></span>'+controls+'</h2>'+body+'</section>';
    const root=document.createElement('div');
    root.id='aurora';
    root.innerHTML=`
        <header><b><i></i>Personal Space</b><small>AURORA</small><span></span>
            <button data-act="cloud">${icon('cloud')}<em id="au-account"></em></button>
            ${buttons('theme settings')}</header>
        <aside>${buttons('home star tasks knowledge files tools games')}<hr>${buttons('classic')}</aside>
        <main id="au-main" tabindex="-1">
            <div id="au-hero">
                <canvas id="au-sky"></canvas><canvas id="au-light"></canvas>
                <div id="au-welcome"><button data-act="calendar" id="au-date" title="打开日历"></button><h1 id="au-hello"></h1>
                <button data-act="search">${icon('search')}搜索网页、收藏、笔记或命令…<kbd>Ctrl K</kbd></button></div>
                <time id="au-time"></time>
            </div>
            <div id="au-grid">
                ${card('star',button('settings','manage','管理分组和网站')+button('plus','add','添加网站'),'<div id="au-folders"></div><div id="au-links"></div>')}
                ${card('timer',button('expand','immerse','沉浸专注'),`
                    <div id="au-session"><div id="au-ring"><strong></strong><small></small></div>
                    <div><select id="au-duration" aria-label="专注时长"><option value="25">专注 25 分钟</option><option value="45">专注 45 分钟</option><option value="5">休息 5 分钟</option></select>
                    <div><button id="au-start" data-act="start"></button>${button('reset','reset','重置')}</div></div></div>`)}
                ${card('tasks','<small id="au-count"></small>',`
                    <div id="au-items"></div>
                    <form id="au-taskform">${icon('plus')}<input maxlength="200" required placeholder="添加任务，回车保存" aria-label="添加任务"></form>`)}
                ${card('memo',button('expand','edit','展开便签'),'<textarea id="au-text" aria-label="快速记录" placeholder="记下此刻的想法…"></textarea><small id="au-saved">仅保存在本机</small>')}
                ${card('recent',button('reset','clear','清空最近使用'),'<div id="au-history"></div>')}
            </div>
        </main>
        <nav>${buttons('home search knowledge files timer memo tools games')}</nav>
        <dialog id="au-panel" aria-labelledby="au-title"><h2 id="au-title"></h2><div id="au-body"></div></dialog>
        <div id="au-toast" role="status"></div>`;
    document.body.append(root);
    const back=document.createElement('button');
    back.id='au-return';
    back.textContent='✦ Aurora';
    document.body.append(back);
    const panel=$('au-panel'), content=$('au-body');
    let toast;
    function notify(message) {
        $('au-toast').textContent=message;
        clearTimeout(toast);
        toast=setTimeout(()=>$('au-toast').textContent='',2700);
    }
    function show(title,markup) {
        $('au-title').innerHTML=title+'<span></span>'+button('close','dismiss','关闭');
        content.innerHTML=markup;
        if(!panel.open) panel.showModal();
        content.querySelector('input,textarea')?.focus();
    }
    function desktop(classic) {
        document.documentElement.classList.toggle('au-on',!classic);
        root.hidden=classic;
        document.querySelector('.skip-to-content').href=classic?'#main-dashboard':'#au-main';
        back.hidden=!classic;
        save('classic',classic);
        if(!classic) document.title='Personal Space · Aurora';
        else document.title=settings.pageTitle;
        window.dispatchEvent(new Event('resize'));
    }
    back.onclick=()=>desktop(false);
    paintAurora($('au-sky'),$('au-light'));
    const palettes=['极光','深海','樱花','森林','赛博','午夜'];
    function appearance() {
        root.dataset.palette=read('palette',0);
        root.classList.toggle('still',read('still',false));
        root.classList.toggle('no-dock',read('dock',false));
        root.classList.toggle('no-rail',read('rail',false));
        for(const key of ['star','timer','tasks','memo','recent']) $('au-'+key).hidden=read('hide-'+key,false);
        const grid=$('au-grid');
        for(const el of grid.children) el.dataset.width=read('width-'+el.id,'auto');
        for(const key of read('order',[])) {
            const node=$('au-'+key);
            if(node?.parentNode===grid) grid.append(node);
        }
    }
    function customize() {
        show('桌面外观','<div id="au-colors">'+palettes.map((name,i)=>'<button data-color="'+i+'" aria-pressed="'+(i===read('palette',0))+'">'+name+'</button>').join('')+'</div>'+
            [['still','关闭动画'],['dock','隐藏程序坞'],['rail','隐藏侧栏']].map(([key,label])=>'<label><input type="checkbox" data-option="'+key+'" '+(read(key,false)?'checked':'')+'> '+label+'</label>').join('')+
            '<h3>桌面组件</h3>'+[...$('au-grid').children].map((el,i)=>{
                const key=el.id.slice(3);
                return '<div class="au-row"><label><input type="checkbox" data-card="'+key+'" '+(el.hidden?'':'checked')+'> '+labels[key]+'</label><span></span><select data-width="'+el.id+'" aria-label="'+labels[key]+'桌面宽度"><option value="auto">默认</option><option value="half">半宽</option><option value="full">整行</option></select><button data-up="'+key+'" '+(!i?'disabled':'')+'>上移</button></div>';
            }).join('')+'<button data-act="classic">切换到经典桌面</button>');
        content.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{save('palette',Number(b.dataset.color));appearance();customize();});
        content.querySelectorAll('[data-option]').forEach(b=>b.onchange=()=>{save(b.dataset.option,b.checked);appearance();});
        content.querySelectorAll('[data-card]').forEach(b=>b.onchange=()=>{save('hide-'+b.dataset.card,!b.checked);appearance();});
        content.querySelectorAll('select[data-width]').forEach(select=>{
            select.value=$(select.dataset.width).dataset.width;
            select.onchange=()=>{save('width-'+select.dataset.width,select.value);appearance();};
        });
        content.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{
            const el=$('au-'+b.dataset.up);
            el.previousElementSibling.before(el);
            save('order',[...$('au-grid').children].map(item=>item.id.slice(3)));
            customize();
        });
    }
    for(const el of $('au-grid').children) {
        const handle=el.querySelector('h2');
        handle.onpointerdown=e=>{
            if(e.button!==0||e.target.closest('button')||root.classList.contains('immersed')) return;
            handle.setPointerCapture(e.pointerId);
            el.classList.add('moving');
        };
        const target=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#au-grid section');
        const clear=()=>$('au-grid').querySelector('.destination')?.classList.remove('destination');
        handle.onpointermove=e=>{
            if(!handle.hasPointerCapture(e.pointerId)) return;
            clear();
            if(target(e)!==el) target(e)?.classList.add('destination');
        };
        handle.onlostpointercapture=()=>{clear();el.classList.remove('moving');};
        handle.onpointerup=e=>{
            if(!handle.hasPointerCapture(e.pointerId)) return;
            const dest=target(e);
            if(!dest||dest===el) return;
            clear();el.classList.remove('moving');
            if(el.compareDocumentPosition(dest)&Node.DOCUMENT_POSITION_FOLLOWING) dest.after(el);
            else dest.before(el);
            save('order',[...$('au-grid').children].map(item=>item.id.slice(3)));
        };
    }
    function row(parent, name, fn, key='next') {
        const b=document.createElement('button');
        b.innerHTML=icon(key);
        b.append(document.createTextNode(name));
        b.onclick=fn;
        parent.append(b);
        return b;
    }
    let folder=0;
    function bookmarks() {
        const tabs=$('au-folders'), links=$('au-links');
        tabs.replaceChildren(); links.replaceChildren();
        if(!shortcutFolders.some(f=>f.id===folder)) folder=0;
        if(shortcutFolders.length) for(const f of [{id:0,name:'全部'},...shortcutFolders]){
            const b=document.createElement('button');
            b.textContent=f.name;
            b.setAttribute('aria-pressed',folder===f.id);
            b.onclick=()=>{folder=f.id;bookmarks();};
            tabs.append(b);
        }
        for(const item of shortcuts.filter(s=>!folder||s.folder===folder)) {
            const b=document.createElement('button');
            const tile=document.createElement('i');
            tile.setAttribute('aria-hidden','true');
            b.setAttribute('aria-label',item.name);
            tile.textContent=item.name.slice(0,1).toUpperCase();
            tile.style.background=item.bgColor||'';
            const src=brand(item);
            if(src) {
                const img=new Image();
                img.alt=''; img.referrerPolicy='no-referrer';
                img.onload=()=>tile.replaceChildren(img);
                img.src=src;
            }
            b.append(tile,document.createTextNode(item.name));
            b.title=item.name;
            b.onclick=()=>visit(item);
            links.append(b);
        }
        if(!links.children.length) row(links,'添加网站',()=>run('add'),'plus');
    }
    function brand(item) {
        if(/^https?:\/\//i.test(item.iconUrl)) return item.iconUrl;
        try {
            const domain=new URL(item.url).hostname;
            return 'https://www.google.com/s2/favicons?sz=64&domain='+encodeURIComponent(domain);
        } catch { return ''; }
    }
    function visit(item) {
        if(!/^https?:\/\//i.test(item.url)) return notify('仅支持 HTTP 或 HTTPS 地址');
        remember('site:'+item.id);
        if(item.target==='_blank') window.open(item.url,'_blank','noopener');
        else location.assign(item.url);
    }
    function manage() {
        show('管理常用网站','<form id="au-group"><input required maxlength="40" placeholder="新分组名称"><button>创建分组</button></form>');
        $('au-group').onsubmit=e=>{
            e.preventDefault();addFolder(e.target.elements[0].value);manage();
        };
        for(const f of shortcutFolders){
            const line=document.createElement('div');
            line.className='au-row';line.textContent=f.name;
            row(line,'重命名',()=>{renameFolder(f.id);manage();},'memo');
            row(line,'删除',()=>{deleteFolder(f.id);manage();},'close');
            content.append(line);
        }
        for(const s of shortcuts) {
            const line=document.createElement('div');
            line.className='au-row';
            row(line,s.name,()=>{panel.close();openEditShortcut(s.id);},'memo');
            row(line,'删除',()=>{if(confirm('删除网站「'+s.name+'」？')) {deleteShortcut(s.id);manage();}},'close');
            content.append(line);
        }
    }
    function tasks() {
        const list=$('au-items');
        list.replaceChildren();
        $('au-count').textContent=todos.filter(t=>t.completed).length+' / '+todos.length;
        for(const task of todos) {
            const line=document.createElement('div');
            line.className='au-row';
            const label=document.createElement('label'), check=document.createElement('input');
            check.type='checkbox';check.checked=task.completed;
            check.onchange=()=>toggleTodo(task.id);
            label.append(check,document.createTextNode(task.text));
            line.innerHTML=button('close','remove','删除任务');
            line.firstChild.onclick=()=>deleteTodo(task.id);
            line.prepend(label);
            list.append(line);
        }
        if(!todos.length) list.innerHTML='<p>还没有任务，添加今天的第一件事吧。</p>';
    }
    $('au-taskform').onsubmit=e=>{
        e.preventDefault();
        const input=e.target.elements[0];
        addTodo(input.value);input.value='';
        $('au-items').scrollTop=$('au-items').scrollHeight;
    };
    const memo=$('au-text');
    memo.value=read('text','');
    memo.oninput=()=>{
        $('au-saved').textContent=save('text',memo.value)?'已保存到本机 · '+memo.value.length+' 字符':'保存失败，请复制备份';
    };
    function remember(key) {
        save('history',[key,...read('history',[]).filter(k=>k!==key)].slice(0,6));
        historyList();
    }
    function historyList() {
        const list=$('au-history');
        list.replaceChildren();
        for(const key of read('history',[])) {
            if(key.startsWith('site:')){
                const item=shortcuts.find(s=>'site:'+s.id===key);
                if(item) row(list,item.name,()=>visit(item),'star');
            } else if(labels[key]) row(list,labels[key],()=>run(key),key);
        }
        if(!list.children.length) list.innerHTML='<p>打开过的网站和工具会显示在这里。</p>';
    }
    const duration=$('au-duration'), start=$('au-start'), ring=$('au-ring');
    let session=read('session',{minutes:25,left:1500,end:0});
    duration.value=session.minutes;
    function reset() {
        session={minutes:+duration.value,left:duration.value*60,end:0};
        save('session',session);tick();
    }
    duration.onchange=reset;
    function tick() {
        const now=new Date(), hour=now.getHours();
        $('au-account').textContent=cloudSyncState.user?'已登录':'本地模式';
        $('au-time').textContent=now.toTimeString().slice(0,5);
        $('au-date').textContent=now.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});
        const greeting=hour<5?'夜深了':hour<11?'早上好':hour<14?'中午好':hour<18?'下午好':'晚上好';
        $('au-hello').textContent=greeting+'，'+(settings.greetingName||cloudSyncState.user?.email?.split('@')[0]||'欢迎回来');
        if(session.end) {
            session.left=Math.max(0,Math.ceil((session.end-Date.now())/1000));
            if(!session.left) {
                session.end=0;
                save('session',session);
                notify(session.minutes===5?'休息结束':'专注完成，休息一下吧');
            }
        }
        const remaining=session.left;
        ring.style.setProperty('--progress',remaining/(session.minutes*60)*360+'deg');
        ring.firstChild.textContent=[Math.floor(remaining/60),remaining%60].map(n=>String(n).padStart(2,'0')).join(':');
        ring.lastChild.textContent=!remaining?'已完成':session.end?(session.minutes===5?'休息中':'专注中'):remaining===session.minutes*60?'准备就绪':'已暂停';
        start.innerHTML=session.end?icon('pause')+'暂停':icon('play')+(remaining===session.minutes*60?'开始':remaining?'继续':'再来一次');
    }
    function calculate(expression) {
        const tokens=expression.match(/\d*\.?\d+|[-+*/()]/g)||[];
        if(tokens.join('')!==expression.replace(/\s/g,'')||tokens.length>120) throw Error();
        let pos=0;
        function value() {
            if(tokens[pos]==='-'){pos++;return -value();}
            if(tokens[pos]==='('){
                pos++;const result=sum();
                if(tokens[pos++]!==')') throw Error();
                return result;
            }
            return Number(tokens[pos++]);
        }
        function product(){
            let n=value();
            while(['*','/'].includes(tokens[pos])) n=tokens[pos++]==='*'?n*value():n/value();
            return n;
        }
        function sum(){
            let n=product();
            while(['+','-'].includes(tokens[pos])) n=tokens[pos++]==='+'?n+product():n-product();
            return n;
        }
        const n=sum();
        if(pos!==tokens.length||!Number.isFinite(n)) throw Error();
        return String(Number(n.toPrecision(14)));
    }
    function tools() {
        const methods={
            '计算器':calculate,
            'JSON 美化':s=>JSON.stringify(JSON.parse(s),null,2),
            'JSON 压缩':s=>JSON.stringify(JSON.parse(s)),
            'URL 编码':encodeURIComponent,'URL 解码':decodeURIComponent,
            'Base64 编码':s=>btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join('')),
            'Base64 解码':s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0))),
            '按行去重':s=>[...new Set(s.split('\n'))].join('\n'),
            '字数统计':s=>Array.from(s).length+' 个字符 · '+s.split('\n').length+' 行',
            '时间戳转日期':s=>new Date(Number(s)*(s.trim().length===10?1000:1)).toLocaleString('zh-CN')
        };
        show('工具箱','<select id="au-method" aria-label="选择工具">'+Object.keys(methods).map(k=>'<option>'+k+'</option>').join('')+'</select><textarea placeholder="输入内容，例如 (12 + 3) * 4" aria-label="输入内容"></textarea><textarea readonly aria-label="结果" placeholder="结果"></textarea><button id="au-copy">复制结果</button>');
        const [input,out]=content.querySelectorAll('textarea');
        input.oninput=$('au-method').onchange=()=>{
            try {out.value=input.value?methods[$('au-method').value](input.value):'';}
            catch {out.value='请检查输入格式';}
        };
        $('au-copy').onclick=async e=>{
            try { await navigator.clipboard.writeText(out.value);e.target.textContent='已复制'; }
            catch {out.select();e.target.textContent='请手动复制';}
        };
    }
    function search() {
        show('全局搜索','<input id="au-query" autocomplete="off" maxlength="200" aria-label="搜索" placeholder="搜索网页、网站、笔记、文件或命令"><p>@ 笔记　# 文件　+ 任务　= 计算　> 命令</p><div id="au-results"></div>');
        const query=$('au-query'),list=$('au-results');
        let index=0;
        function highlight(){
            [...list.children].forEach((el,i)=>el.classList.toggle('chosen',index===i));
            list.children[index]?.scrollIntoView({block:'nearest'});
        }
        query.oninput=()=>{
            list.replaceChildren();index=0;
            const q=query.value.trim(), prefix=/^[@#+=>]/.test(q)?q[0]:'';
            const term=q.slice(prefix.length).trim(), lower=term.toLowerCase();
            const result=(label,action,fn)=>row(list,label,()=>{panel.close();fn();},action);
            if(prefix==='+'){
                if(term) result('添加任务 · '+term,'tasks',()=>{addTodo(term);run('tasks');});
            } else if(prefix==='='){
                try {
                    const answer=calculate(term);
                    result('复制结果 · '+answer,'tools',async()=>{
                        try {await navigator.clipboard.writeText(answer);notify('已复制');} catch {notify(answer);}
                    });
                } catch {list.textContent='输入算式，例如 = 128 * 36';}
            } else {
                if(!prefix&&term) for(const s of shortcuts.filter(s=>s.name.toLowerCase().includes(lower)).slice(0,5))
                    result(s.name,'star',()=>visit(s));
                if(!prefix||prefix==='>') for(const key of ['tasks','memo','timer','tools','knowledge','files','calendar','theme','games','star','settings','classic'])
                    if(labels[key].includes(lower)||key.includes(lower)) result(labels[key],key,()=>run(key));
                if(prefix!=='>'&&(term||prefix)){
                    for(const entry of spaceLibrary.search(lower,prefix).slice(0,10))
                        result(entry.label,entry.action,()=>run(entry.action,entry.id));
                    if(prefix&&!cloudSyncState.user) result('登录后搜索私人资料','cloud',()=>run('cloud'));
                }
                if(!prefix&&term) {
                    const engine=searchEngines[settings.searchEngine]||searchEngines.google;
                    const routes={g:['Google','https://www.google.com/search?q='],gh:['GitHub','https://github.com/search?q='],b:['哔哩哔哩','https://search.bilibili.com/all?keyword='],zh:['知乎','https://www.zhihu.com/search?q=']};
                    const match=term.match(/^(g|gh|b|zh)\s+(.+)/);
                    const [name,url]=match?routes[match[1]]:[engine.name,engine.action+'?'+engine.param+'='];
                    result(name+' 搜索 · '+(match?.[2]||term),'search',()=>{
                        const destination=url+encodeURIComponent(match?.[2]||term);
                        if(settings.searchNewTab) window.open(destination,'_blank','noopener');
                        else location.assign(destination);
                    });
                }
            }
            if(!list.textContent) list.textContent='暂无匹配结果';
            highlight();
        };
        query.onkeydown=e=>{
            if(e.isComposing||!list.children.length) return;
            if(e.key==='Enter') {
                e.preventDefault();
                list.children[index].click();
            }
            if(['ArrowDown','ArrowUp'].includes(e.key)){
                e.preventDefault();
                index=(index+(e.key==='ArrowDown'?1:-1)+list.children.length)%list.children.length;
                highlight();
            }
        };
        query.oninput();
    }
    function reveal(key) {
        const el=$('au-'+key);
        el.hidden=false;
        el.scrollIntoView({block:'center',behavior:root.classList.contains('still')?'instant':'smooth'});
        if(key==='tasks') $('au-taskform').elements[0].focus({preventScroll:true});
        if(key==='memo') memo.focus({preventScroll:true});
    }
    function libraryRoute() {
        if (root.hidden) return;
        const route=location.hash.slice(2);
        for(const key of ['knowledge','files']) {
            const view=$(key+'-lightbox');
            if(view.classList.contains('active')&&(key!==route||!cloudSyncState.user)) closeOverlay(view);
        }
        if(!['#/knowledge','#/files'].includes(location.hash)||!cloudSyncState.user) return;
        if(!$(route+'-lightbox').classList.contains('active')) spaceLibrary.open(route,history.state?.item);
    }
    window.addEventListener('popstate',libraryRoute);
    document.addEventListener('library-ready',libraryRoute);
    function run(key,id) {
        if(panel.open) panel.close();
        if(['tools','timer','memo','tasks','games','star'].includes(key)) remember(key);
        switch(key){
            case 'home': window.scrollTo(0,0);break;
            case 'theme':customize();break;
            case 'classic':desktop(true);break;
            case 'games':location.assign('games/');break;
            case 'search':search();break;
            case 'tools':tools();break;
            case 'manage':manage();break;
            case 'add':$('add-shortcut-btn').click();populateFolderDropdown(folder);break;
            case 'calendar': {
                const month=new Date();
                month.setDate(1);
                show('日历','<div class="au-row"><button id="au-prev">上月</button><b></b><button id="au-next">下月</button></div><div id="au-month"></div>');
                function draw(delta) {
                    month.setMonth(month.getMonth()+delta);
                    content.querySelector('b').textContent=month.toLocaleDateString('zh-CN',{year:'numeric',month:'long'});
                    const days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
                    const today=new Date();
                    const current=month.getFullYear()===today.getFullYear()&&month.getMonth()===today.getMonth();
                    $('au-month').innerHTML=[...'日一二三四五六',...Array(month.getDay()).fill(''),...Array.from({length:days},(_,i)=>i+1)]
                        .map(day=>'<div class="'+(current&&day===today.getDate()?'today':'')+'">'+day+'</div>').join('');
                }
                $('au-prev').onclick=()=>draw(-1);
                $('au-next').onclick=()=>draw(1);
                draw(0);break;
            }
            case 'settings':case 'cloud':
                $('settings-btn').click();
                if(key==='cloud') $('section-cloud').scrollIntoView();
                break;
            case 'knowledge':case 'files':
                if(cloudSyncState.user) {
                    history.pushState({aurora:true,item:id},'','#/'+key);
                    libraryRoute();
                }
                else show(labels[key],'<p>登录后即可使用私人知识库和云盘。</p><button data-act="cloud">登录或注册</button>');
                break;
            case 'star':case 'tasks':case 'timer':case 'memo':reveal(key);break;
            case 'clear':save('history',[]);historyList();break;
            case 'edit':
                show('快速记录 · 本机','<textarea id="au-large" aria-label="展开便签"></textarea>');
                $('au-large').value=memo.value;
                $('au-large').oninput=e=>{memo.value=e.target.value;memo.oninput();};
                break;
            case 'start':
                tick();
                if(!session.left) reset();
                session.end=session.end?0:Date.now()+session.left*1000;
                save('session',session);tick();remember('timer');break;
            case 'reset':reset();break;
            case 'immerse':root.classList.toggle('immersed');break;
        }
    }
    root.addEventListener('click',e=>{
        const b=e.target.closest('[data-act]');
        if(b) run(b.dataset.act);
    });
    document.addEventListener('keydown',e=>{
        if(e.key==='Escape'){
            const exit=document.querySelector('#knowledge-lightbox.active #close-knowledge,#files-lightbox.active #close-files');
            if(exit) {e.stopPropagation();exit.click();return;}
        }
        if(root.hidden||document.querySelector('.lightbox.active,.modal-overlay.active,.settings-page.active')) return;
        if(e.key==='Escape'&&root.classList.contains('immersed')) root.classList.remove('immersed');
        if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
            e.preventDefault();
            if(!panel.open&&!root.classList.contains('immersed')) search();
        }
    },true);
    document.addEventListener('tasks-changed',tasks);
    document.addEventListener('bookmarks-changed',()=>{bookmarks();historyList();});
    appearance();bookmarks();tasks();historyList();tick();setInterval(tick,1000);
    const libraryLink=['#/knowledge','#/files'].includes(location.hash);
    desktop(!libraryLink&&read('classic',false));
    if(libraryLink) libraryRoute();
});
