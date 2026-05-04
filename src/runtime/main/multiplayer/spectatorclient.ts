// @ts-nocheck
/* eslint-disable */
import $ from 'jquery';
import { RoomClient } from '@/network/client';
import { nullInputs } from '../../input/input';
import { changeGamemode, player, setCurrentPlayer, setMatchTimer, setMtype, setPlayerType, setStageSelect, startGame } from '../main';
import { setChosenChar } from '../../menus/css';
let client = null;
let roomId = null;
const playerInputBuffer = [nullInputs(), nullInputs(), nullInputs(), nullInputs()];
export function saveNetworkInputs(playerSlot, inputBuffer) {
  playerInputBuffer[playerSlot][0] = inputBuffer;
}
export function connectAsSpectator() {
  const requestedRoom = prompt("Host's room code:");
  if (requestedRoom) {
    connectToRoom(requestedRoom);
  }
}
function getClient() {
  if (!client) {
    client = new RoomClient({
      url: roomUrl(),
      onStatus: status => $('#connstatus').css('background-color', status === 'open' ? 'green' : status === 'error' ? 'red' : 'yellow'),
      onMessage: handleMessage
    });
  }
  client.connect();
  return client;
}
function connectToRoom(requestedRoom) {
  roomId = requestedRoom;
  clearRoster();
  getClient().send({
    type: 'spectate_room',
    roomId
  });
}
function handleMessage(message) {
  switch (message.type) {
    case 'room_joined':
      roomId = message.roomId;
      $('#mpcode').prop('value', roomId);
      break;
    case 'room_snapshot':
      clearRoster();
      syncSpectator(message.players.length);
      setStageSelect(message.stage);
      changeGamemode(message.mode);
      if (message.mode === 3) {
        startGame();
      }
      break;
    case 'player_status':
      syncSpectator(Math.max(message.player.slot + 1, 1));
      setChosenChar(message.player.slot, message.player.character);
      if (player[message.player.slot]?.phys && message.player.position) {
        player[message.player.slot].phys.pos = message.player.position;
      }
      break;
    case 'input_frame':
      saveNetworkInputs(message.slot, message.input);
      break;
    case 'char_selection':
      setChosenChar(message.slot, message.character);
      break;
    case 'game_mode':
      changeGamemode(message.mode);
      break;
    case 'stage_sync':
      setStageSelect(message.stage);
      break;
    case 'start_game':
      setStageSelect(message.stage);
      startGame();
      break;
    case 'state_patch':
      if (message.patch?.matchTimer !== undefined) {
        setMatchTimer(message.patch.matchTimer);
      }
      break;
    default:
      break;
  }
}
function syncSpectator(exactportnumber) {
  for (let i = 0; i < exactportnumber && i < 4; i++) {
    setPlayerType(i, 2);
    setMtype(i, 99);
    setCurrentPlayer(i, i);
  }
}
function clearRoster() {
  for (let i = 0; i < 4; i++) {
    setPlayerType(i, -1);
    setMtype(i, 99);
    setCurrentPlayer(i, -1);
  }
}
function roomUrl() {
  if (import.meta.env.VITE_MULTIPLAYER_URL) {
    return import.meta.env.VITE_MULTIPLAYER_URL;
  }
  const picked = localStorage.getItem('pickedServer');
  if (picked === 'lan') {
    const host = localStorage.getItem('lastLANIP') || location.hostname;
    return `ws://${host}:${location.port || '5000'}/rooms`;
  }
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${location.host}/rooms`;
}
