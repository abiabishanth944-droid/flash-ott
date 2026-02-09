const id = '69628cbe674c5104000cb221'; fetch('http://localhost:3000/api/movies/' + id + '/view', {method: 'POST'}).then(res => res.json()).then(console.log).catch(console.error);
