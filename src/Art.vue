<script setup lang="ts">
import {
  Cat,
  Flame,
  MessageCircleQuestion,
  Coins,
  Hand,
  PartyPopper,
  Vote,
  Mail,
  Sparkles,
  PiggyBank,
  Fish,
  Globe,
  Laugh,
  Dices,
  Music2,
  Hourglass,
  Snowflake,
  MoonStar,
  Languages,
  Image,
  NotebookPen,
  Palette,
  Cloud,
  Smile,
  Heart,
  Feather,
  Crown,
  Layers,
  Sun,
  Ticket,
} from "lucide-vue-next";
defineProps<{ id: string }>();
const icons: Record<string, unknown> = {
  dailywife: Heart,
  wife: MessageCircleQuestion,
  genshin: Sparkles,
  emojimix: Smile,
  moyucalendar: Sun,
  shindan: Crown,
  hyaku: Feather,
  diana: NotebookPen,
  curse: Flame,
  cybercat: Cat,
  party: MessageCircleQuestion,
  coins: Coins,
  rsc: Hand,
  roulette: PartyPopper,
  vote: Vote,
  fadian: Mail,
  anotherfortune: Sparkles,
  pig: PiggyBank,
  mcfish: Fish,
  reborn: Globe,
  symbols: Laugh,
  lots: Ticket,
  music: Music2,
  time: Hourglass,
  ac: Snowflake,
  sleep: MoonStar,
  jp: Languages,
  photo: Image,
  text: NotebookPen,
  poster: Palette,
  words: Cloud,
  emoji: Smile,
  cpstory: Heart,
  tarot: Feather,
  chess: Crown,
  poker: Layers,
  today: Sun,
  life: Dices,
};
</script>
<template>
  <svg viewBox="0 0 210 120" aria-hidden="true" class="art">
    <ellipse cx="105" cy="104" rx="53" ry="6" fill="#27414c" opacity=".13" />
    <g
      stroke="#203038"
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
      fill="#fffcef"
    >
      <path
        d="M32 42q9 0 9-10q0 10 9 10q-9 0-9 10q0-10-9-10M162 79q10 0 10-11q0 11 10 11q-10 0-10 11q0-11-10-11"
        stroke-width="1.8"
      />
      <circle cx="159" cy="26" r="3" fill="#fff" stroke="none" />
      <circle cx="55" cy="85" r="4" fill="#fff" stroke="none" />
      <g v-if="id === 'idiom'" transform="rotate(-9 105 58)">
        <rect x="64" y="20" width="78" height="79" rx="13" fill="#f5a840" />
        <rect x="64" y="14" width="78" height="78" rx="12" />
        <path
          d="M103 21v63M71 53h64M74 24l59 58m-59 0 59-58"
          stroke="#eac781"
          stroke-dasharray="4 5"
          stroke-width="1.6"
        />
        <text
          x="103"
          y="71"
          text-anchor="middle"
          fill="#25333b"
          stroke="none"
          font-size="48"
          font-weight="900"
        >
          成
        </text>
        <circle cx="139" cy="79" r="20" fill="#fc8568" />
        <text
          x="139"
          y="89"
          text-anchor="middle"
          stroke="none"
          fill="#fff"
          font-weight="900"
          font-size="29"
        >
          ?
        </text>
      </g>
      <g v-else-if="id === 'pitch'" transform="rotate(-10 105 60)">
        <path
          d="M62 72V53a44 44 0 0 1 88 0v19h-12V52a32 32 0 0 0-64 0v20Z"
          fill="#9874f3"
        />
        <rect x="58" y="53" width="24" height="43" rx="10" fill="#ffb4c2" />
        <rect x="131" y="53" width="24" height="43" rx="10" fill="#ffb4c2" />
        <path d="M71 58v31m72-31v31" stroke="#fff" stroke-width="5" />
        <path d="M113 77V43l14 8v9l-12-5" fill="#203038" />
        <ellipse cx="103" cy="77" rx="11" ry="8" fill="#ffdc5e" />
      </g>
      <g v-else-if="id === 'dish'">
        <path d="M110 63l40-50m-27 53 42-46" stroke-width="5" />
        <path
          d="M60 64q-1-20 15-24q6-14 23-12q10-15 29-1q30 5 24 37"
          fill="#fffdf7"
        />
        <path
          d="M75 40q-3-16 19-17q28-13 33 12q11 22-10 24q-10-7-20 1q-20 7-22-20"
        />
        <circle cx="99" cy="40" r="12" fill="#ffbe30" />
        <path d="M86 90v12h39V90Z" fill="#75cec6" />
        <path d="M53 60h104q-7 36-52 36T53 60Z" fill="#66cbbd" />
        <path d="M61 69h88" stroke="#fff5db" stroke-width="5" />
        <path d="M92 79v2m24-2v2m-16 1q4 6 9 0" fill="none" />
      </g>
      <g v-else-if="id === 'fishing'">
        <path
          d="M44 89q15 13 29 0t30 0t30 0t30 0"
          stroke="white"
          stroke-width="6"
          fill="none"
        />
        <g transform="rotate(-16 100 61)">
          <path
            d="M72 68L46 78l6-19-6-20 26 12Q97 18 142 41Q180 62 140 77Q100 98 72 68Z"
            fill="#ff8866"
          />
          <path d="M91 37q5-22 30-13l-3 11M106 59l-16-6 5 16Z" fill="#ffce51" />
          <circle cx="135" cy="53" r="4" fill="#183047" />
          <path d="M128 66q4 5 9 0" fill="none" />
        </g>
      </g>
      <g v-else-if="id === 'wheel'">
        <path d="M86 103l12-43h14l12 43Z" fill="#ffa37e" />
        <circle cx="105" cy="56" r="43" fill="#fff2cd" />
        <path
          v-for="(c, i) in [
            '#ff896d',
            '#9dd9fa',
            '#fee17a',
            '#84d5b1',
            '#ff896d',
            '#9dd9fa',
            '#fee17a',
            '#84d5b1',
          ]"
          :key="i"
          :fill="c"
          :transform="'rotate(' + i * 45 + ' 105 56)'"
          d="M105 56V19a37 37 0 0 1 26 11Z"
          stroke-width="2"
        />
        <circle cx="105" cy="56" r="9" />
        <path d="M95 10h20l-10 18Z" fill="#e9635d" />
      </g>
      <g v-else-if="id === 'word' || id === 'memory'">
        <g
          v-for="(c, i) in id === 'word' ? ['A', 'B', 'C'] : ['♣', '♥', '♣']"
          :key="i"
          :transform="
            'translate(' +
            (i * 33 + 48) +
            ' ' +
            (i === 1 ? 18 : 38) +
            ') rotate(' +
            (i - 1) * 15 +
            ' 23 30)'
          "
        >
          <rect
            width="47"
            height="60"
            rx="8"
            :fill="['#fff6e5', '#ffcd58', '#7cd7b6'][i]"
          />
          <text
            x="24"
            y="41"
            font-weight="900"
            font-size="31"
            fill="#203038"
            stroke="none"
            text-anchor="middle"
          >
            {{ c }}
          </text>
        </g>
      </g>
      <g v-else transform="rotate(-10 105 60)">
        <rect x="68" y="24" width="77" height="78" rx="21" fill="#fc946b" />
        <rect x="66" y="17" width="77" height="78" rx="21" />
        <g transform="translate(81 33) scale(1.95)">
          <component
            :is="icons[id] || Dices"
            :size="24"
            color="#263438"
            fill="#ffdb67"
            :stroke-width="1.7"
          />
        </g>
      </g>
    </g>
  </svg>
</template>
