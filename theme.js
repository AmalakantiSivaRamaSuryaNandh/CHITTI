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
