const fs = require('node:fs');
const yaml = require('js-yaml');
fs.mkdirSync('postman', {recursive:true});
const write = (name,data) => fs.writeFileSync('postman/'+name+'.json',JSON.stringify(data,null,2)+'\n');

async function generate(service,port,endpoint) {
  const baseUrl = 'http://127.0.0.1:'+port;
  const response = await fetch(baseUrl+endpoint);
  if (!response.ok) throw Error(service+' OpenAPI '+response.status);
  const spec = await response.json();
  if (service === 'Spring') {
    delete spec.servers;
    fs.mkdirSync('product-api-spring/docs',{recursive:true});
    fs.writeFileSync('product-api-spring/docs/spring-openapi.yaml',yaml.dump(spec));
  }
  const items = [];
  function add(name,method,path,status,body,checks=[]) {
    const operation = spec.paths[path][method.toLowerCase()];
    if (!operation.responses[status]) throw Error('Réponse non documentée '+service+' '+status);
    const url = '{{baseUrl}}'+path.replace('{id}',status===404?'0':'{{productId}}');
    const request = {method,url,description:operation.description,header:[{key:'Accept',value:'application/json'}]};
    if (body) {
      request.header.push({key:'Content-Type',value:'application/json'});
      request.body = {mode:'raw',raw:JSON.stringify(body,null,2), options:{raw:{language:'json'}}};
    }
    items.push({name,request,event:[{listen:'test',script:{type:'text/javascript',exec:[
      'pm.test("HTTP '+status+'", () => pm.response.to.have.status('+status+'));',...checks
    ]}}]});
  }
  const path = '/api/products';
  add('Create Product','POST',path,201,{name:'Clavier mécanique',price:79.99},[
    'const p = pm.response.json();',
    'pm.test("Identifiant numérique", () => pm.expect(p.id).to.be.a("number").above(0));',
    'pm.test("Prix enregistré", () => pm.expect(p.price).to.eql(79.99));',
    'pm.collectionVariables.set("productId", p.id);'
  ]);
  add('List Products','GET',path,200,null,[
    'const list = pm.response.json();',
    'pm.test("Liste non vide", () => pm.expect(list).to.be.an("array").that.is.not.empty);',
    'pm.test("Produit présent", () => pm.expect(list.some(p => p.id === Number(pm.collectionVariables.get("productId")))).to.be.true);'
  ]);
  add('Get Product','GET',path+'/{id}',200,null,[
    'pm.test("Produit relu", () => pm.expect(pm.response.json()).to.include({id:Number(pm.collectionVariables.get("productId")),name:"Clavier mécanique",price:79.99}));'
  ]);
  add('Invalid Price','POST',path,400,{name:'Clavier',price:-1});
  add('Missing Product','GET',path+'/{id}',404);
  write('Product_API_'+service+'.postman_collection',{
    info:{name:'Product API – '+service,schema:'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'},
    variable:[{key:'baseUrl',value:baseUrl},{key:'productId',value:''}],item:[{name:'Produits',item:items}]
  });
  write('dev-'+service+'.postman_environment',{name:'dev – '+service,values:[{key:'baseUrl',value:baseUrl,enabled:true}],_postman_variable_scope:'environment'});
}
Promise.all([generate('Spring',8081,'/v3/api-docs'),generate('Express',8082,'/openapi.json'),generate('Laravel',8083,'/openapi')])
  .catch(err=>{console.error(err);process.exitCode=1;});
