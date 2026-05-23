(async function(){
  const base = 'http://localhost:5000/api';
  try{
    const regRes = await fetch(base + '/auth/register', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({name:'DevUser', email:'dev@example.com', password:'password'})
    });
    const reg = await regRes.json();
    console.log('REGISTER', regRes.status, reg);

    const loginRes = await fetch(base + '/auth/login', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({email:'dev@example.com', password:'password'})
    });
    const login = await loginRes.json();
    console.log('LOGIN', loginRes.status, login);

    const token = login.token;
    const createRes = await fetch(base + '/tasks', {
      method: 'POST', headers: {'Content-Type':'application/json', Authorization: 'Bearer ' + token},
      body: JSON.stringify({title:'First Task', description:'Created during smoke test'})
    });
    const created = await createRes.json();
    console.log('CREATE', createRes.status, created);

    const listRes = await fetch(base + '/tasks', { headers: { Authorization: 'Bearer ' + token }});
    const list = await listRes.json();
    console.log('LIST', listRes.status, list);

    // update
    const updRes = await fetch(base + '/tasks/' + created._id, { method: 'PUT', headers: {'Content-Type':'application/json', Authorization: 'Bearer ' + token}, body: JSON.stringify({completed:true}) });
    const upd = await updRes.json();
    console.log('UPDATE', updRes.status, upd);

    const delRes = await fetch(base + '/tasks/' + created._id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token }});
    const del = await delRes.json();
    console.log('DELETE', delRes.status, del);

  }catch(err){
    console.error('SMOKE ERROR', err);
  }
})();
