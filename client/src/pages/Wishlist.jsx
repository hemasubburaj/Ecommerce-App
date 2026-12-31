import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useApp } from '../ctx';
import { Empty, Grid, Spinner, useMeta } from '../components';

export default function Wishlist() {
  useMeta('Wishlist'); const { wish } = useApp(); const [items, setItems] = useState(null);
  useEffect(() => {
    if (!wish.length) return setItems([]);
    api.get('/products', { params: { ids: wish.join(','), limit: 100 } }).then((r) => setItems(r.data.items)).catch(() => setItems([]));
  }, [wish.join(',')]); // eslint-disable-line
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12"><h1 className="mb-6 text-3xl text-maroon">Your wishlist</h1>
      {!items ? <Spinner /> : items.length ? <Grid items={items} /> : <Empty title="Your wishlist is empty" text="Tap the heart on any product to save it on this device."><Link to="/shop" className="btn btn-primary">Browse products</Link></Empty>}</div>
  );
}
