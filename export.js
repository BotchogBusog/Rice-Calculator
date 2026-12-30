function riceReport(){
  const pdf=new window.jspdf.jsPDF({unit:'pt',format:'a4',compress:true})
  pdf.addFileToVFS('Rice.ttf',riceFont)
  pdf.addFont('Rice.ttf','Rice','normal')
  pdf.setFont('Rice')
  const green='#164637', muted='#50665b', white='#ffffff'
  const box=(x,y,w,h,c)=>pdf.setFillColor(c).roundedRect(x,y,w,h,4,4,'F')
  const write=(value,x,y,size=10,color=green,align='left',width=515)=>{
    pdf.setFontSize(size)
    const length=pdf.getTextWidth(value)
    if(length>width)pdf.setFontSize(size*width/length)
    pdf.setTextColor(color).text(value,x,y,{align})
  }
  const date=new Date().toLocaleDateString('en-PH',{month:'long',day:'numeric',year:'numeric'})
  let y
  function header(){
    box(32,26,531,48,green)
    write('Rice Ledger',46,57,21,white)
    write(date,549,55,10,white,'right')
    write('SACK WEIGHTS  /  KG',36,94,9,muted)
    write(count.textContent+'   ·   '+money(+rate.value)+' per kg',559,94,10,green,'right')
    y=105
  }
  function space(height){
    if(y+height>798){pdf.addPage();header()}
  }
  header()
  list.querySelectorAll('.batch').forEach((batch,i)=>{
    const title=batch.querySelector('.batchTitle b').textContent
    const name=batch.querySelector('.tableName').value.trim()
    pdf.setFontSize(11)
    const lines=pdf.splitTextToSize(title+(name?'   /   '+name:''),510)
    while(lines.length>40){space(560);for(const line of lines.splice(0,40)){write(line,38,y+12,11);y+=14}}
    space(89+(lines.length-1)*14)
    for(const line of lines){write(line,36,y+11,11);y+=14}
    const entries=Array.from(batch.querySelectorAll('.sack input'))
    entries.forEach((field,k)=>{
      const index=i*10+k,x=33+k*53,hunos=marked.has(index)
      box(x,y+3,50,40,hunos?'#ffedba':'#f0f4ed')
      write('#'+(index+1),x+25,y+14,8,muted,'center')
      write(field.value===''?'—':fmt(+field.value),x+25,y+28,12,green,'center',46)
      if(hunos)write('Hunos',x+25,y+39,8,'#714600','center')
    })
    write(batch.querySelector('.sub').textContent,36,y+58,10,muted)
    write(batch.querySelector('.subtotal b').textContent,559,y+58,11,green,'right')
    y+=75
  })
  space(146)
  box(32,y,531,142,green)
  results.querySelectorAll('.row').forEach((row,i)=>{
    write(row.firstChild.textContent,47,y+19+i*18,10,white)
    write(row.querySelector('b').textContent,548,y+19+i*18,10,white,'right')
  })
  pdf.setDrawColor('#719688').line(47,y+102,548,y+102)
  write(due.textContent,47,y+127,13,white)
  write(balance.textContent,548,y+127,16,'#ffda84','right')
  const pages=pdf.getNumberOfPages()
  for(let page=1;page<=pages;page++){
    pdf.setPage(page)
    write('Hunos marks do not affect payment.',34,817,9,muted)
    write('Page '+page+' of '+pages,560,817,9,muted,'right')
  }
  return pdf
}
document.getElementById('exportPDF').onclick=()=>{
  calc()
  const invalid=document.querySelector('input:invalid')
  if(invalid){invalid.reportValidity();return}
  if(balance.textContent==='—'){alert('Check the weight adjustment before exporting.');return}
  try{riceReport().save('Rice-Ledger-'+new Date().toLocaleDateString('sv-SE')+'.pdf')}
  catch(error){console.error(error);alert('PDF export failed. Choose Print and select Save as PDF.')}
}
