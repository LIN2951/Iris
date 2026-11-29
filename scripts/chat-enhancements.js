(() => {
'use strict';
const DRAFT_PREFIX='iris-chat-draft-v1:';
const $=selector=>document.querySelector(selector);
const safeRead=key=>{try{return localStorage.getItem(key)||''}catch{return ''}};
const safeWrite=(key,value)=>{try{if(value)localStorage.setItem(key,value);else localStorage.removeItem(key)}catch{}};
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