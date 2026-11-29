(() => {
'use strict';
const NOTICE_KEY='iris-disable-author-notice-v1';
const DRAFT_PREFIX='iris-chat-draft-v1:';
const $=selector=>document.querySelector(selector);
const safeRead=key=>{try{return localStorage.getItem(key)||''}catch{return ''}};
const safeWrite=(key,value)=>{try{if(value)localStorage.setItem(key,value);else localStorage.removeItem(key)}catch{}};
const settingsContent=$('#settingsContent');
const style=document.createElement('style');
style.textContent='.iris-extra-settings{margin:18px 14px;padding:16px;border:1px solid var(--line,#ddd);border-radius:16px;background:var(--surface,#fff);color:var(--text,inherit)}.iris-extra-settings h3{font-size:15px;margin:0 0 8px}.iris-extra-settings p{font-size:12px;line-height:1.6;color:var(--muted,#888);margin:6px 0 12px}.iris-extra-settings label{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:14px}.iris-extra-settings input{width:20px;height:20px;accent-color:var(--accent,#3978d5)}';
document.head.append(style);
function mountSetting(){
 const content=$('#settingsContent'),screen=$('#settingsScreen');
 if(!content||!screen||screen.hidden||content.querySelector('[data-iris-extra-settings]'))return;
 const card=document.createElement('section');card.className='iris-extra-settings';card.dataset.irisExtraSettings='';
 const heading=document.createElement('h3');heading.textContent='开屏作者声明';
 const description=document.createElement('p');description.textContent='关闭后，启动 Iris 时将不再弹出首次打开的作者声明。此设置只影响作者声明，不影响开屏加载和版本更新提示。';
 const label=document.createElement('label');label.textContent='关闭作者声明';
 const toggle=document.createElement('input');toggle.type='checkbox';toggle.checked=safeRead(NOTICE_KEY)==='yes';toggle.setAttribute('aria-label','关闭开屏作者声明');
 toggle.addEventListener('change',()=>{
  safeWrite(NOTICE_KEY,toggle.checked?'yes':'');
  if(toggle.checked){const dialog=$('#authorNoticeDialog');if(dialog?.open)dialog.close();safeWrite('iris-author-notice-accepted-v1','yes')}
  else safeWrite('iris-author-notice-accepted-v1','');
 });
 label.append(toggle);card.append(heading,description,label);content.append(card);
}
const settingsObserver=new MutationObserver(mountSetting);
if(settingsContent)settingsObserver.observe(settingsContent,{childList:true,subtree:true});
const screenObserver=new MutationObserver(mountSetting);
const screen=$('#settingsScreen');if(screen)screenObserver.observe(screen,{attributes:true,attributeFilter:['hidden']});
mountSetting();
let currentKey='';
const input=$('#messageInput'),title=$('#chatTitle');
const draftKey=()=>DRAFT_PREFIX+encodeURIComponent((title?.textContent||'Chat').trim()||'Chat');
function restoreDraft(){
 if(!input)return;
 const nextKey=draftKey();
 if(currentKey===nextKey)return;
 currentKey=nextKey;
 const draft=safeRead(currentKey);
 if(draft&&!input.value){input.value=draft;input.dispatchEvent(new Event('input',{bubbles:true}))}
}
if(input){
 restoreDraft();
 input.addEventListener('input',()=>{currentKey=draftKey();safeWrite(currentKey,input.value)});
 const titleObserver=new MutationObserver(restoreDraft);if(title)titleObserver.observe(title,{childList:true,subtree:true,characterData:true});
 const form=input.closest('form');
 form?.addEventListener('submit',()=>{const key=currentKey||draftKey();setTimeout(()=>{if(!input.value.trim())safeWrite(key,'')},1200)});
 window.addEventListener('pagehide',()=>{const key=currentKey||draftKey();safeWrite(key,input.value)});
}

window.IrisAutoAvatar = Object.freeze({
  onRoleReply(role, message) {
    if (!role || !message || message.mine || role.chatSettings?.autoAvatarChange !== true) return false;
    const pool = Array.isArray(role.avatarPool) ? role.avatarPool.filter(src => typeof src === 'string' && src.trim()) : [];
    const current = String(role.avatar || '');
    if (current && !pool.includes(current)) pool.unshift(current);
    if (pool.length < 2) return false;
    const alternatives = pool.filter(src => src !== current);
    if (!alternatives.length) return false;
    role.avatarPool = pool;
    role.avatar = alternatives[Math.floor(Math.random() * alternatives.length)];
    return true;
  }
});
})();