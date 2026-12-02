import { useState } from 'react'
import axios from 'axios';
import './App.css';
import { useEffect } from 'react';

const API = "http://localhost:3000/api";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState("");
  const [order, setOrder] = useState("");
  const [message, setMessage] =useState("");

  //get data produk dari backend
  useEffect(()=>{
    axios.get(`${API}/products`)
    .then((response)=>{
      setProducts(response.data);
    })
    .catch(() => {
      setMessage("Gagal get produk");
    });
  },[]);

  //menambahkan produk ke keranjang
  function addToCart(product) {
    const exiting = cart.find(
      (item) => item.id === product.id 
    );
    if (exiting) {
      setCart(cart.map((item) =>
        item.id === product.id
        ? {...item,quantity: item.quantity + 1 }
        : item
      ));
    } else {
      setCart([...cart, {...product, quantity: 1}]);
    }
  }
  //ubah jumlah barang
  function updateQuantity(id, amount) {
    setCart(cart.map((item) => item.id === id
    ? {...item, quantity: item.quantity + amount}
    :item
  )
  .filter((item) => item.quantity > 0 )
  );
  }

  //menghitung total belanja
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );
  
  //checkout
  async function checkout() {
    if(!customer.trim()){
      setMessage("Nama wajib di isi");
      return;
    }

    if(cart.length === 0){
      setMessage("keranjang belanja kosong");
      return;
    }
  
  try {
    const response = await axios.post(`${API}/orders`, {
      customer, items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity
      }))
    });
    setMessage(response.data.message);
    setCart([]);
    setCustomer("");

    //update stok produk
    const result = await axios.get(`${API}/products`);
    setProducts(result.data);
  }catch (error) {
    setMessage(error.response?.data?.message || "Gagal checkout");
  }
}


  return(
    <div className="container">
      <header>
        <h1>RMT Store</h1>
        <p>Toko Parfum</p>
      </header>

      <h2>Daftar Produk</h2>
      <div className="products">
        {products.map((product) => (
          <div className="product-card" key={product.id}>
            <h3>{product.name}</h3>
            <p>Harga : Rp. {product.price.toLocaleString("id-ID")}</p>
            <p>Stok : {product.stock}</p>
            <button onClick={() => addToCart(product)}>
               Tambah ke keranjang
            </button>
          </div>
        ))}
      </div>

      <h2>Keranjang Belanja (cart)</h2>
      {cart.map((item) =>(
        <div className="cart-item" key={item.id}>
          <span>
            {item.name} - Rp
            {(item.price * item.quantity).toLocaleString("id-ID")}
          </span>
          <button onClick={() => updateQuantity(item.id, -1)}>-</button>
          <span>{item.quantity}</span>
          <button onClick={() => updateQuantity(item.id, 1)}>+</button>
        </div>
      ))}
      <h3>Total: Rp {total.toLocaleString("id-ID")}</h3>

      <h2>Checkout</h2>
      <input type="text" placeholder="nama pelanggan"
      value={customer} onChange={(e) => setCustomer(e.target.value)}></input>
      <button onClick={checkout}>Buat pesanan</button>
      {message && <p>{message}</p>}

    </div>
  );
}
export default App;
