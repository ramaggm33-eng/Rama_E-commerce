const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());


//
let products = [
  { id: 1, 
    name: 'velixir icarus', 
    price: 500000,
    stock: 50
  },
  { id: 2, 
    name: 'velixir galatea', 
    price: 489000,
    stock: 100
  },
  { id: 3, 
    name: 'velixir apollo', 
    price: 550000,
    stock: 75
  },
  { id: 4,
    name: 'velixir zephyr',
    price: 600000,
    stock: 30   
  }
];

// Data pesanan sementara
let orders = [];

//get produk
app.get('/api/products', (req, res) => {
    res.json(products);
});

//get produk by id
app.get('/api/products/:id',(req, res) => {
    const product = products.find(
        (item) => item.id === Number(req.params.id)
    );
    if(!product) {
        return res.status(404).json({ 
            message: "Product tidak ada"
         });
    }
    res.json(product);
});

//create order
app.post("/api/orders", (req, res) => {
    const { customer, items } = req.body;
    if(!customer || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ 
            message: "Data pesanan tidak lengkap"
        });
    }
    let total = 0;
    const orderItems = [];

    for(const item of items){
        const product = products.find(
            (product) => product.id === Number(item.productId)
        );
        const quantity = Number(item.quantity);

        if(!product || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ 
                message: "Product atau jumlah kosong"
            });
        }
        if(product.stock < quantity) {
            return res.status(400).json({
                message: `stok ${product.name} tidak cukup`
            });
        }

        orderItems.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity,
            subtotal: product.price * quantity
        });
        total += product.price * quantity;
    }

    //hapus stok setelah barang dibeli
    for(const item of orderItems){
        const product = products.find(
            (product) => product.id === item.productId
        );
        product.stock -= item.quantity;
    }
    const newOrder ={
        id: orders.length + 1,
        customer,
        items: orderItems,
        total,
        date: new Date().toISOString()
    };

    orders.push(newOrder);

    res.status(201).json({
        message: "order berhasil dibuat",
        order: newOrder
    });
});

//menampilkan semua order
app.get("/api/orders",(req, res) =>{
    res.json(orders);
});

app.listen(3000, () => {
    console.log("Serer berjalan di port http://localhost:3000");
});