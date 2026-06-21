require("dotenv").config();

const express = require("express");
const { MercadoPagoConfig, Preference, Payment } = require("mercadopago");

const app = express();
app.use(express.json());
app.use(express.static("public"));

const mpClient = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN
});

const preferenceClient = new Preference(mpClient);
const paymentClient    = new Payment(mpClient);

// ─────────────────────────────────────────────────────────────────────────────
app.post("/create-preference", async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "El carrito no puede estar vacío." });
    }

    const itemsSanitizados = items.map((item) => ({
      id:          String(item.id),
      title:       String(item.title),
      quantity:    parseInt(item.quantity, 10),
      unit_price:  parseFloat(item.unit_price),
      currency_id: item.currency_id || "ARS"
    }));

    const preferenceData = {
      items: itemsSanitizados,
      back_urls: {
        success: "http://localhost:3000/pago-exitoso",
        failure: "http://localhost:3000/pago-fallido",
        pending: "http://localhost:3000/pago-pendiente"
      },
      auto_return:      "approved",
      notification_url: "https://witty-fans-run.loca.lt/webhook/mp"
    };

    const result = await preferenceClient.create({ body: preferenceData });

    return res.status(200).json({ init_point: result.init_point });

  } catch (error) {
    console.error("[ERROR] /create-preference:", error);
    return res.status(500).json({ error: "Error interno al procesar el pago." });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
app.post("/webhook/mp", async (req, res) => {
  try {
    const topic     = req.query.topic || req.body.type;
    const paymentId = req.query.id    || req.body?.data?.id;

    if (topic !== "payment" || !paymentId) {
      return res.status(200).send("OK");
    }

    const paymentInfo = await paymentClient.get({ id: paymentId });
    const status      = paymentInfo.status;
    const orderId     = paymentInfo.external_reference;

    if (status === "approved") {
      // TODO: marcar la orden como pagada en tu BD y despachar el producto/servicio
    } else if (status === "rejected") {
      // TODO: marcar la orden como rechazada en tu BD
    } else if (status === "in_process") {
      // TODO: mantener la orden en estado pendiente en tu BD
    }

    return res.status(200).send("OK");

  } catch (error) {
    console.error("[ERROR] /webhook/mp:", error.message);
    return res.status(500).send("Error interno");
  }
});

// ─────────────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});