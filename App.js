import { parsePrice, quoteTotal } from './logic';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Share,
  BackHandler,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';
import seed from './seed.json';

const money = (n) => 'Q' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
function Icon({ name, size = 20, color = ink }) {
  return <Feather name={name} size={size} color={color} />;
}
function Button({ label, onPress, children, style, disabled = false, id }) {
  return (
    <Pressable
      testID={id}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.button, style, { opacity: disabled ? 0.42 : pressed ? 0.65 : 1 }]}
    >
      {children}
    </Pressable>
  );
}
function Field({ label, value, set, placeholder, number, maxLength = 55 }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.title}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={set}
        accessibilityLabel={label}
        maxLength={maxLength}
        placeholder={placeholder}
        placeholderTextColor="#73777d"
        keyboardType={number ? 'decimal-pad' : 'default'}
        style={s.input}
      />
    </View>
  );
}
export default function App() {
  const [data, set] = useState(null);
  const [warning, warn] = useState('');
  const [loaded, markLoaded] = useState(false);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (!live) return;
        set(raw ? JSON.parse(raw) : initial);
        markLoaded(true);
      })
      .catch(() => {
        if (live) {
          set(initial);
          warn('No pudimos leer tus datos. Los cambios serán temporales.');
        }
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (loaded && data)
      AsyncStorage.setItem(key, JSON.stringify(data)).catch(() =>
        warn('No se guardaron los cambios en este dispositivo.'),
      );
  }, [data, loaded]);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView style={s.frame} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {!!warning && <Text style={s.note}>{warning}</Text>}
          {data && <Home data={data} set={set} />}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function usePage() {
  const [page, go] = useState('home');
  useEffect(() => {
    if (page === 'home' || Platform.OS !== 'android') return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      go('home');
      return true;
    });
    return () => listener.remove();
  }, [page]);
  return [page, go];
}

const paper = '#fdfdf9',
  ink = '#13234e',
  blue = '#1543bb',
  muted = '#536587',
  yellow = '#ffdc5b';
const key = '@vitrina-gt/orders-v1';
const initial = { products: seed.map((x, i) => ({ ...x, id: 'sample' + i })), cart: {} };

function Awning() {
  return (
    <View style={{ flexDirection: 'row', height: 29 }}>
      {Array.from({ length: 11 }, (_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            borderBottomLeftRadius: 18,
            borderBottomRightRadius: 18,
            backgroundColor: i % 2 ? '#cddfff' : blue,
            borderTopColor: ink,
            borderTopWidth: 3,
          }}
        />
      ))}
    </View>
  );
}

function Home({ data, set }) {
  const [page, go] = usePage();
  const [search, query] = useState('');
  const [draft, edit] = useState({ name: '', detail: '', price: '' });
  const [error, showError] = useState('');
  const { products, cart } = data;
  const items = products.filter((x) => cart[x.id]);
  const total = quoteTotal(items, cart);
  const count = items.reduce((n, x) => n + cart[x.id], 0);
  const quote = [
    'Cotización · Vitrina',
    ...items.map(
      (x) => cart[x.id] + ' × ' + x.name + ' (' + money(x.price) + ') = ' + money(x.price * cart[x.id]),
    ),
    '',
    'Total ' + money(total),
    'Precios en quetzales.',
  ].join('\n');
  function change(id, delta) {
    set((prev) => ({
      ...prev,
      cart: { ...prev.cart, [id]: Math.max(0, Math.min(999, (prev.cart[id] || 0) + delta)) },
    }));
  }
  async function share() {
    try {
      if (Platform.OS === 'web' && !navigator.share) {
        await navigator.clipboard.writeText(quote);
        showError('Cotización copiada. Pegala en tu chat.');
      } else await Share.share({ message: quote });
    } catch {
      showError('Podés seleccionar y copiar el texto de la cotización.');
    }
  }
  function add() {
    const product = {
      id: String(Date.now()),
      name: draft.name.trim(),
      detail: draft.detail.trim() || 'Por unidad',
      price: parsePrice(draft.price),
    };
    set({ products: [product, ...products], cart });
    edit({ name: '', detail: '', price: '' });
    query('');
    go('home');
  }
  if (page === 'add')
    return (
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.form}>
        <Button label="Volver" onPress={() => go('home')} style={{ alignSelf: 'flex-start' }}>
          <Icon name="arrow-left" />
          <Text style={s.title}>Catálogo</Text>
        </Button>
        <Text style={s.heading}>Nuevo producto</Text>
        <Field
          label="Producto"
          value={draft.name}
          set={(name) => edit({ ...draft, name })}
          placeholder="Café de Antigua"
        />
        <Field
          label="Precio en quetzales"
          number
          value={draft.price}
          set={(price) => edit({ ...draft, price })}
          placeholder="45.00"
        />
        <Field
          label="Presentación (opcional)"
          value={draft.detail}
          set={(detail) => edit({ ...draft, detail })}
          placeholder="Bolsa de 1 libra"
        />
        <Button
          label="Guardar producto"
          style={s.action}
          onPress={add}
          disabled={!draft.name.trim() || !parsePrice(draft.price)}
        >
          <Text style={s.white}>Guardar producto</Text>
        </Button>
      </ScrollView>
    );
  const checkout = page === 'quote';
  const list = checkout
    ? items
    : products.filter((x) =>
        (x.name + ' ' + x.detail).toLowerCase().includes(search.trim().toLowerCase()),
      );
  return (
    <>
      <Awning />
      <View style={[s.row, { paddingHorizontal: 20, paddingVertical: 16 }]}>
        {checkout && (
          <Button label="Volver al catálogo" onPress={() => go('home')}>
            <Icon name="arrow-left" />
          </Button>
        )}
        <Text style={[s.heading, { flex: 1 }]}>{checkout ? 'Cotización' : 'Vitrina'}</Text>
        {!checkout && (
          <Button label="Producto" style={s.add} onPress={() => go('add')}>
            <Icon name="plus" size={17} />
            <Text style={s.title}>Producto</Text>
          </Button>
        )}
      </View>
      {!checkout && (
        <View style={[s.row, s.search]}>
          <Icon name="search" color={muted} />
          <TextInput
            placeholder="Buscar en mi catálogo"
            placeholderTextColor={muted}
            style={{ flex: 1, color: ink, fontSize: 16, paddingVertical: 13 }}
            accessibilityLabel="Buscar"
            value={search}
            onChangeText={query}
          />
          {!!search && (
            <Button label="Limpiar búsqueda" onPress={() => query('')}>
              <Icon name="x" />
            </Button>
          )}
        </View>
      )}
      <ScrollView
        key={page}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        {!checkout && (
          <Text style={[s.note, { marginTop: 14 }]}>{list.length} productos · Guatemala</Text>
        )}
        {list.map((x, i) => (
          <View key={x.id} style={[s.row, s.product]}>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={s.title}>{x.name}</Text>
              <Text style={s.note}>{x.detail}</Text>
              <Text style={s.price}>{money(checkout ? x.price * cart[x.id] : x.price)}</Text>
            </View>
            <View style={[s.row, { gap: 1 }]}>
              {!!cart[x.id] && (
                <>
                  <Button label={'Restar ' + x.name} style={s.minus} onPress={() => change(x.id, -1)}>
                    <Icon name="minus" color={blue} />
                  </Button>
                  <Text style={[s.title, { width: 32, textAlign: 'center' }]}>{cart[x.id]}</Text>
                </>
              )}
              <Button
                id={'add-' + i}
                label={'Agregar ' + x.name}
                style={s.plus}
                disabled={cart[x.id] === 999}
                onPress={() => change(x.id, 1)}
              >
                <Icon name="plus" color="#fff" />
              </Button>
            </View>
          </View>
        ))}
        {!list.length && (
          <Text style={[s.note, { marginVertical: 22 }]}>
            {checkout
              ? 'Volvé al catálogo para elegir productos.'
              : 'Probá otro nombre o agregá un producto.'}
          </Text>
        )}
        {checkout && !!count && (
          <View style={s.receipt}>
            <Text selectable style={{ color: ink, fontSize: 15, lineHeight: 23 }}>
              {quote}
            </Text>
          </View>
        )}
        {checkout && !!count && (
          <Button
            label="Vaciar cotización"
            onPress={() => {
              set({ ...data, cart: {} });
              go('home');
            }}
          >
            <Text style={s.note}>Vaciar cotización</Text>
          </Button>
        )}
      </ScrollView>
      <View
        style={{
          padding: 16,
          backgroundColor: paper,
          borderTopWidth: 1,
          borderColor: '#e3e8f1',
          gap: 8,
        }}
      >
        {checkout && !!error && <Text style={s.note}>{error}</Text>}
        <Button
          id="quote"
          label={checkout ? 'Compartir' : 'Ver cotización'}
          disabled={!count}
          style={[s.action, { paddingHorizontal: 18 }]}
          onPress={
            checkout
              ? share
              : () => {
                  showError('');
                  go('quote');
                }
          }
        >
          <Icon name={checkout ? 'share' : 'shopping-bag'} color="#fff" />
          <Text style={[s.white, { flex: 1 }]}>{checkout ? 'Compartir' : 'Ver cotización'}</Text>
          <Text style={s.white}>{money(total)}</Text>
        </Button>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: paper },
  frame: { flex: 1, width: '100%', maxWidth: 580, alignSelf: 'center' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minWidth: 44,
    minHeight: 44,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { color: ink, fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  note: { fontSize: 14, color: muted, lineHeight: 20 },
  form: { padding: 22, gap: 20, paddingBottom: 70 },
  input: {
    fontSize: 17,
    color: ink,
    backgroundColor: '#fff',
    padding: 15,
    borderColor: muted,
    borderWidth: 1,
    borderRadius: 13,
  },

  heading: { fontSize: 34, fontWeight: '900', color: ink, letterSpacing: -1.5 },
  white: { fontSize: 16, fontWeight: '700', color: '#fff' },
  action: { backgroundColor: blue, borderRadius: 16, minHeight: 58 },
  add: { paddingHorizontal: 13, backgroundColor: yellow, borderRadius: 16, gap: 4 },
  search: {
    marginHorizontal: 20,
    backgroundColor: '#ecf2ff',
    borderRadius: 13,
    paddingHorizontal: 15,
    minHeight: 50,
  },
  product: { paddingVertical: 16, borderBottomWidth: 1, borderColor: '#e1e4ec' },
  price: { color: blue, fontSize: 18, fontWeight: '800', marginTop: 2 },
  minus: { backgroundColor: '#e5eeff', borderRadius: 15 },
  plus: { backgroundColor: blue, borderRadius: 15 },
  receipt: {
    backgroundColor: '#fff8d6',
    padding: 18,
    marginVertical: 18,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: ink,
  },
});
