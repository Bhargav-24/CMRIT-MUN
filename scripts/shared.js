const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];

// Data
const committees=[
 {n:'UNHRC',f:'United Nations Human Rights Council',img:'6. UNHRC.png',descImg:'6. UNHRC - desc.png'},
 {n:'DISEC',f:'Disarmament and International Security Committee',img:'4. DISEC.png',descImg:'4. DISEC - desc.png'},
 {n:'AIPPM',f:'All India Political Parties Meet',img:'3. AIPPM.png',descImg:'3. AIPPM - desc.png'},
 {n:'CSW',f:'United Nations Commission on the Status of Women',img:'5. UNCSW.png',descImg:'5. UNCSW - desc.png'},
 {n:'IP',f:'International Press',img:'1. IP.png',descImg:'1. IP - desc.png'}];
const days=[
 ['Meet your fellow delegates and get oriented','Opening ceremony and first committee session','Learn the rules of debate together','Begin building your bloc and sharing ideas'],
 ['Return to committee with fresh perspectives','Negotiate, collaborate, and write working papers','Respond to new developments in committee','Bring draft resolutions forward for discussion'],
 ['Refine proposals through final debate','Present resolutions and vote as a committee','Close the conference together','Celebrate the ideas and voices in the room']];

