<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use OpenApi\Attributes as OA;

#[OA\Info(version: '1.0', title: 'Product API – Laravel')]
#[OA\Schema(schema: 'ProductInput', required: ['name', 'price'], properties: [
    new OA\Property(property: 'name', type: 'string', maxLength: 120, example: 'Clavier mécanique'),
    new OA\Property(property: 'price', type: 'number', maximum: 99999999.99, minimum: 0, example: 79.99)
])]
#[OA\Schema(schema: 'Product', allOf: [
    new OA\Schema(ref: '#/components/schemas/ProductInput'),
    new OA\Schema(required: ['id'], properties: [new OA\Property(property: 'id', type: 'integer', example: 1)])
])]
class ProductController extends Controller
{
    #[OA\Get(path: '/api/products', description: 'Retourne le catalogue complet.', summary: 'Lister les produits',
        responses: [new OA\Response(response: 200, description: 'Catalogue',
            content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/Product')))])]
    public function index()
    {
        return Product::orderBy('id')->get();
    }

    #[OA\Post(path: '/api/products', description: 'Enregistre le nom et le prix.', summary: 'Créer un produit',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/ProductInput')),
        responses: [
            new OA\Response(response: 201, description: 'Produit créé', content: new OA\JsonContent(ref: '#/components/schemas/Product')),
            new OA\Response(response: 400, description: 'Nom ou prix invalide')
        ])]
    public function store(Request $request)
    {
        $v = Validator::make($request->json()->all(), [
            'name' => 'required|string|max:120',
            'price' => 'required|numeric|between:0,99999999.99|decimal:0,2',
        ]);
        if ($v->fails() || is_string($request->json('price'))) {
            return response()->json(['message' => 'Nom ou prix invalide'], 400);
        }
        return response()->json(Product::create($v->validated()), 201);
    }

    #[OA\Get(path: '/api/products/{id}', description: 'Recherche par identifiant numérique.', summary: 'Consulter un produit',
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Produit trouvé', content: new OA\JsonContent(ref: '#/components/schemas/Product')),
            new OA\Response(response: 400, description: 'Identifiant invalide'),
            new OA\Response(response: 404, description: 'Produit introuvable')
        ])]
    public function show(string $id)
    {
        if (!ctype_digit($id)) {
            return response()->json(['message' => 'Identifiant invalide'], 400);
        }
        return Product::findOrFail($id);
    }
}

