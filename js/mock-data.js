/**
 * ============================================================
 *  LA FLOR — MOCK DATA  (Fase 2)
 *  Más productos, más variedad, casos borde:
 *  - Producto sin stock
 *  - Producto con precio mayor en DOC, DECENA, MILL
 *  - Producto muy barato (centavos)
 *  - Producto con stock bajo
 * ============================================================
 */
const MOCK_PRODUCTOS = [
  {
    MAS_VENDIDO: "SI", ID_PRODUCTO: 1,
    NOMBRE_PRODUCTO: "Pan Francés",
    PRECIO_VENTA_UNITARIO: 0.20, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 1.80, UNIDAD_VENTA_MAYOR: "DECENA",
    FAMILIA_PRODUCTO: "PANIFICADORA", GRUPO_PRODUCTO: "PAN",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 200,
    DESCRIPCION_PRODUCTO: "Pan crujiente elaborado con harina de trigo, levadura natural y sal marina. Horneado fresco cada mañana desde las 5am."
  },
  {
    MAS_VENDIDO: "SI", ID_PRODUCTO: 2,
    NOMBRE_PRODUCTO: "Pan de Molde Integral",
    PRECIO_VENTA_UNITARIO: 5.50, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 55.00, UNIDAD_VENTA_MAYOR: "DOC",
    FAMILIA_PRODUCTO: "PANIFICADORA", GRUPO_PRODUCTO: "PAN",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 35,
    DESCRIPCION_PRODUCTO: "Pan de molde con harina integral, semillas de linaza y miel natural. Alto en fibra. Ideal para el desayuno familiar."
  },
  {
    MAS_VENDIDO: "NO", ID_PRODUCTO: 3,
    NOMBRE_PRODUCTO: "Croissant de Mantequilla",
    PRECIO_VENTA_UNITARIO: 2.50, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 22.00, UNIDAD_VENTA_MAYOR: "DECENA",
    FAMILIA_PRODUCTO: "PASTELERIA", GRUPO_PRODUCTO: "BOCADITOS",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 40,
    DESCRIPCION_PRODUCTO: "Croissant hojaldrado con mantequilla importada. Textura crujiente por fuera, suave y aireado por dentro."
  },
  {
    MAS_VENDIDO: "SI", ID_PRODUCTO: 4,
    NOMBRE_PRODUCTO: "Torta de Chocolate",
    PRECIO_VENTA_UNITARIO: 65.00, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 0, UNIDAD_VENTA_MAYOR: "",
    FAMILIA_PRODUCTO: "PASTELERIA", GRUPO_PRODUCTO: "TORTAS",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 5,
    DESCRIPCION_PRODUCTO: "Torta húmeda de tres capas con cobertura de ganache de chocolate belga y decoración artesanal. Perfecta para cumpleaños."
  },
  {
    MAS_VENDIDO: "NO", ID_PRODUCTO: 5,
    NOMBRE_PRODUCTO: "Torta Tres Leches",
    PRECIO_VENTA_UNITARIO: 70.00, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 0, UNIDAD_VENTA_MAYOR: "",
    FAMILIA_PRODUCTO: "PASTELERIA", GRUPO_PRODUCTO: "TORTAS",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1562440499-64c9a111f713?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 3,
    DESCRIPCION_PRODUCTO: "Bizcocho esponjoso bañado en mezcla de leche entera, evaporada y condensada. Cubierto con chantilly y canela en polvo."
  },
  {
    MAS_VENDIDO: "SI", ID_PRODUCTO: 6,
    NOMBRE_PRODUCTO: "Empanada de Carne",
    PRECIO_VENTA_UNITARIO: 1.50, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 14.00, UNIDAD_VENTA_MAYOR: "DECENA",
    FAMILIA_PRODUCTO: "PANIFICADORA", GRUPO_PRODUCTO: "BOCADITOS",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1604152135912-04a022e23696?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 60,
    DESCRIPCION_PRODUCTO: "Empanada rellena de carne molida sazonada con especias peruanas, aceitunas y huevo duro. Masa artesanal."
  },
  {
    MAS_VENDIDO: "NO", ID_PRODUCTO: 7,
    NOMBRE_PRODUCTO: "Chicha Morada",
    PRECIO_VENTA_UNITARIO: 3.00, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 28.00, UNIDAD_VENTA_MAYOR: "DECENA",
    FAMILIA_PRODUCTO: "BEBIDAS", GRUPO_PRODUCTO: "BEBIDAS",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 50,
    DESCRIPCION_PRODUCTO: "Bebida tradicional peruana con maíz morado, piña, membrillo, canela y clavo de olor. Sin preservantes, hecha en casa."
  },
  {
    MAS_VENDIDO: "NO", ID_PRODUCTO: 8,
    NOMBRE_PRODUCTO: "Keke de Naranja",
    PRECIO_VENTA_UNITARIO: 18.00, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 0, UNIDAD_VENTA_MAYOR: "",
    FAMILIA_PRODUCTO: "PASTELERIA", GRUPO_PRODUCTO: "KEKES",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 12,
    DESCRIPCION_PRODUCTO: "Keke esponjoso con ralladura de naranja natural y semillas de amapola. Cubierto con glaseado de naranja y almendras laminadas."
  },
  {
    MAS_VENDIDO: "SI", ID_PRODUCTO: 9,
    NOMBRE_PRODUCTO: "Pan de Yema",
    PRECIO_VENTA_UNITARIO: 0.30, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 2.50, UNIDAD_VENTA_MAYOR: "DECENA",
    FAMILIA_PRODUCTO: "PANIFICADORA", GRUPO_PRODUCTO: "PAN",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 150,
    DESCRIPCION_PRODUCTO: "Pan suave elaborado con yema de huevo y manteca. De sabor dulce y textura esponjosa. El favorito de los más pequeños."
  },
  {
    MAS_VENDIDO: "NO", ID_PRODUCTO: 10,
    NOMBRE_PRODUCTO: "Alfajor de Manjar",
    PRECIO_VENTA_UNITARIO: 1.80, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 16.00, UNIDAD_VENTA_MAYOR: "DECENA",
    FAMILIA_PRODUCTO: "PASTELERIA", GRUPO_PRODUCTO: "BOCADITOS",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 2,   // ← stock muy bajo
    DESCRIPCION_PRODUCTO: "Galletas de maicena con relleno de manjar blanco casero. Espolvoreadas con azúcar impalpable. Hechas al momento."
  },
  {
    MAS_VENDIDO: "NO", ID_PRODUCTO: 11,
    NOMBRE_PRODUCTO: "Torta Red Velvet",
    PRECIO_VENTA_UNITARIO: 80.00, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 0, UNIDAD_VENTA_MAYOR: "",
    FAMILIA_PRODUCTO: "PASTELERIA", GRUPO_PRODUCTO: "TORTAS",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1551529834-525807d6b4f3?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 0,   // ← sin stock
    DESCRIPCION_PRODUCTO: "Torta americana de capas rojas con crema de queso crema y vainilla. Perfecta para ocasiones especiales y eventos."
  },
  {
    MAS_VENDIDO: "NO", ID_PRODUCTO: 12,
    NOMBRE_PRODUCTO: "Limonada de Casa",
    PRECIO_VENTA_UNITARIO: 4.00, UNIDAD_VENTA_UNITARIO: "UND",
    PRECIO_VENTA_MAYOR: 38.00, UNIDAD_VENTA_MAYOR: "DECENA",
    FAMILIA_PRODUCTO: "BEBIDAS", GRUPO_PRODUCTO: "BEBIDAS",
    IMAGEN_PRODUCTO: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&h=300&fit=crop",
    STOCK_PRODUCTO: 30,
    DESCRIPCION_PRODUCTO: "Limonada preparada al momento con limones frescos de La Libertad, azúcar y hierbabuena. Servida fría."
  },
];

// Simula latencia de red realista (200–600ms)
function mockFetch(data, delay = null) {
  const ms = delay !== null ? delay : 200 + Math.random() * 400;
  return new Promise(resolve =>
    setTimeout(() => resolve({ status: "ok", productos: data }), ms)
  );
}
