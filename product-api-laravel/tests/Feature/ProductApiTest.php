<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;

class ProductApiTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name',120);
            $table->decimal('price',10,2);
        });
    }

    public function test_can_list_products(): void
    {
        $this->postJson('/api/products', ['name'=>'Clavier', 'price'=>79.99])->assertCreated()->assertJsonPath('id',1);
        $this->getJson('/api/products')->assertOk()->assertJsonCount(1)->assertJsonStructure(['*'=>['id','name','price']]);
        $this->getJson('/api/products/1')->assertOk()->assertJsonPath('price',79.99);
    }

    public function test_invalid_price(): void
    {
        $this->postJson('/api/products',['name'=>'Test','price'=>-1])->assertStatus(400);
    }

    public function test_missing_product(): void
    {
        $this->getJson('/api/products/0')->assertNotFound();
    }
}
