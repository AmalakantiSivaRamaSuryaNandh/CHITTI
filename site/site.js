const find = selector => document.querySelector(selector)
const theme = find('#theme')
function paint(dark){
  document.documentElement.classList.toggle('dark',dark)
  theme.textContent = dark ? '☀' : '☾'
  theme.setAttribute('aria-label',dark?'Use light theme':'Use dark theme')
}
let choice
try { choice = localStorage.getItem('chitti-color') } catch {}
paint(choice ? choice==='dark' : matchMedia('(prefers-color-scheme: dark)').matches)
theme.onclick=()=>{
  const dark=!document.documentElement.classList.contains('dark')
  paint(dark)
  try { localStorage.setItem('chitti-color', dark?'dark':'light') } catch {}
}
const mini=find('#mini'), helper=find('#helper')
function toggle(open){
  helper.hidden=!open
  mini.setAttribute('aria-expanded',String(open))
}
mini.onclick=()=>toggle(helper.hidden)
document.addEventListener('click',e=>{if(!mini.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
document.querySelectorAll('.tab').forEach(tab=>tab.onclick=()=>{
  const ed=tab.textContent
  document.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-pressed',String(t===tab)))
  find('#welcome').src='welcome-'+ed+'.png'
  find('#providers').src='providers-'+ed+'.png'
  find('#filename').textContent='CHITTI-'+ed+'-Setup-1.0.0-beta.1-x64.exe'
})
const dialog=find('dialog')
document.querySelectorAll('.zoom').forEach(button=>button.onclick=()=>{
  find('dialog img').src=button.querySelector('img').src
  dialog.showModal()
})
dialog.onclick=()=>dialog.close()
document.querySelectorAll('.copy').forEach(button=>button.onclick=async()=>{
  const original=button.textContent
  try {
    await navigator.clipboard.writeText(button.dataset.copy)
    button.textContent='Copied ✓'
    setTimeout(()=>button.textContent=original,1800)
  }catch{window.prompt('Copy this text',button.dataset.copy)}
})
