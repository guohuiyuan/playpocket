import { createApp } from "vue";
import Portrait from "../src/games/Portrait.vue";
import "./guess.css";

createApp(Portrait, { restricted: true }).mount("#quiz");
