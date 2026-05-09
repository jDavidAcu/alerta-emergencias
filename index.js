const express = require('express');
    const app = express();
    app.use(express.json());

    const PORT = process.env.PORT || 3000;

    // This is where the hospital webhook will hit
    app.post('/webhook/ingreso', (req, res) => {
        console.log("¡Alerta recibida!", req.body);
        
        // TODO: Validate policy
        // TODO: Check history
        // TODO: Send notifications
        
        res.status(200).send("Notificación procesada");
    });

    app.listen(PORT, () => {
        console.log(`Servidor de Alerta corriendo en http://localhost:${PORT}`);
    });