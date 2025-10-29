import "./load-env";
import { app } from "./app";

const port = Number(process.env.PORT ?? 8080);

app.listen(port, () => {
    console.log(`Functions API listening on port ${port}`);
});
