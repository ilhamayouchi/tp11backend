const request = require('supertest');
const app = require('../app');
const product = {name:'Clavier', price:79.99};
describe('Catalogue', () => {
  before(() => {
    app.locals.repo = {
      getAll: async () => [{id:1, ...product}],
      getById: async () => undefined,
      create: async (name, price) => ({id:1,name,price})
    };
  });
  it('liste JSON', () => request(app).get('/api/products').expect('Content-Type', /json/).expect(200,[{id:1,...product}]));
  it('création', () => request(app).post('/api/products').send(product).expect(201,{id:1,...product}));
  it('prix invalide', () => request(app).post('/api/products').send({...product,price:-1}).expect(400));
  it('produit absent', () => request(app).get('/api/products/0').expect(404));
});
