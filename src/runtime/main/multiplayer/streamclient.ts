// @ts-nocheck
/* eslint-disable */
import $ from 'jquery';
import { RoomClient } from '@/network/client';
import { nullInputs } from '../../input/input';
import { addPlayer, changeGamemode, characterSelections, currentPlayers, gameMode, mType, matchTimer, player, playerType, ports, setCS, setCurrentPlayer, setMatchTimer, setMtype, setPlayerType, setStageSelect, setTagText, stageSelect, startGame, tagText } from '../main';
import { setChosenChar, setChoosingTag } from '../../menus/css';
import { gameSettings } from '../../settings';
let client = null;
let playerID = null;
let joinedGame = false;
let packetNumber = 0;
export let HOST_GAME_ID = null;
export let inServerMode = false;
export let meHost = false;
const playerInputBuffer = [nullInputs(), nullInputs(), nullInputs(), nullInputs()];
export const giveInputs = {};
bindHeaderControls();
export function setNetInputFlag(name, val) {
  giveInputs[name] = val;
}
export function updateNetworkInputs(inputBuffer, playerSlot) {
  playerInputBuffer[playerSlot][0] = inputBuffer;
  if (!HOST_GAME_ID) {
    return;
  }
  getClient().send({
    type: 'input_frame',
    roomId: HOST_GAME_ID,
    slot: playerSlot,
    frame: packetNumber++,
    input: inputBuffer
  });
}
export function saveNetworkInputs(playerSlot, inputData) {
  playerInputBuffer[playerSlot][0] = inputData;
}
export function retrieveNetworkInputs(playerSlot) {
  return playerInputBuffer[playerSlot][0];
}
export function connectToMPServer() {
  meHost = true;
  inServerMode = true;
  joinedGame = true;
  getClient().send({
    type: 'create_room'
  });
  updateConnectionChip('yellow');
}
export function connectToMPRoom() {
  const roomId = prompt("Host's room code:");
  if (roomId) {
    joinRoom(roomId);
  }
}
export function syncCharacter(index, charSelection) {
  if (!HOST_GAME_ID) {
    return;
  }
  getClient().send({
    type: 'char_selection',
    roomId: HOST_GAME_ID,
    slot: index,
    character: charSelection
  });
  sendPlayerStatus(index);
}
export function syncGameMode(mode) {
  if (!HOST_GAME_ID) {
    return;
  }
  getClient().send({
    type: 'game_mode',
    roomId: HOST_GAME_ID,
    mode
  });
}
export function syncStartGame(stageSelected) {
  if (!HOST_GAME_ID) {
    return;
  }
  getClient().send({
    type: 'start_game',
    roomId: HOST_GAME_ID,
    stage: stageSelected
  });
}
export function syncStage(stage) {
  if (!HOST_GAME_ID) {
    return;
  }
  getClient().send({
    type: 'stage_sync',
    roomId: HOST_GAME_ID,
    stage
  });
}
export function syncTagText(playerSlot, text) {
  if (!HOST_GAME_ID) {
    return;
  }
  getClient().send({
    type: 'tag',
    roomId: HOST_GAME_ID,
    slot: playerSlot,
    tag: text
  });
  sendPlayerStatus(playerSlot);
}
export function syncMatchTimer(timer) {
  if (!HOST_GAME_ID) {
    return;
  }
  getClient().send({
    type: 'state_patch',
    roomId: HOST_GAME_ID,
    frame: packetNumber,
    patch: {
      matchTimer: timer
    }
  });
}
function getClient() {
  if (!client) {
    client = new RoomClient({
      url: roomUrl(),
      onStatus: status => updateConnectionChip(status === 'open' ? 'green' : status === 'error' ? 'red' : 'yellow'),
      onMessage: handleMessage
    });
  }
  client.connect();
  return client;
}
function handleMessage(message) {
  switch (message.type) {
    case 'room_created':
      HOST_GAME_ID = message.roomId;
      playerID = message.clientId;
      $('#mpcode').prop('value', HOST_GAME_ID);
      for (let i = 0; i < Math.max(ports, 1); i++) {
        sendPlayerStatus(i);
      }
      break;
    case 'room_joined':
      HOST_GAME_ID = message.roomId;
      playerID = message.clientId;
      inServerMode = true;
      $('#mpcode').prop('value', HOST_GAME_ID);
      break;
    case 'room_snapshot':
      if (!meHost) {
        syncClientSnapshot(message);
      }
      break;
    case 'peer_joined':
      if (meHost) {
        for (let i = 0; i < Math.max(ports, 1); i++) {
          sendPlayerStatus(i);
        }
        getClient().send({
          type: 'stage_sync',
          roomId: HOST_GAME_ID,
          stage: stageSelect
        });
        getClient().send({
          type: 'game_mode',
          roomId: HOST_GAME_ID,
          mode: gameMode
        });
      }
      break;
    case 'player_status':
      applyPlayerStatus(message.player);
      break;
    case 'char_selection':
      setChosenChar(message.slot, message.character);
      break;
    case 'game_mode':
      if (message.mode === 2 || message.mode === 3 || message.mode === 6) {
        changeGamemode(message.mode);
      }
      break;
    case 'stage_sync':
      setStageSelect(message.stage);
      break;
    case 'start_game':
      setStageSelect(message.stage);
      hideTagEditors();
      setChoosingTag(-1);
      startGame();
      break;
    case 'tag':
      setTagText(message.slot, message.tag);
      break;
    case 'input_frame':
      saveNetworkInputs(message.slot, message.input);
      if (player[message.slot] && message.input?.position) {
        player[message.slot].phys.pos = message.input.position;
      }
      break;
    case 'state_patch':
      if (message.patch?.matchTimer !== undefined) {
        setMatchTimer(message.patch.matchTimer);
      }
      break;
    case 'error':
      console.warn(`Room server error: ${message.code}`, message.message);
      updateConnectionChip('red');
      break;
    default:
      break;
  }
}
function syncClientSnapshot(snapshot) {
  setStageSelect(snapshot.stage);
  if (snapshot.mode === 2 || snapshot.mode === 3 || snapshot.mode === 6) {
    changeGamemode(snapshot.mode);
  }
  for (const remotePlayer of snapshot.players) {
    applyPlayerStatus(remotePlayer);
  }
  if (!joinedGame) {
    joinedGame = true;
    const hostPorts = Math.max(snapshot.players.length, 1);
    for (let slot = ports; slot < hostPorts && slot < 4; slot++) {
      addPlayer(slot, 99);
      setPlayerType(slot, 2);
      setMtype(slot, 99);
      setCurrentPlayer(slot, slot);
      setNetInputFlag(slot, false);
    }
    if (ports < 4) {
      addPlayer(ports, mType[0] || 0);
      setNetInputFlag(ports - 1, true);
    }
  }
}
function applyPlayerStatus(remotePlayer) {
  if (remotePlayer.slot === undefined || remotePlayer.slot < 0 || remotePlayer.slot > 3) {
    return;
  }
  setCS(remotePlayer.slot, remotePlayer.character ?? characterSelections[remotePlayer.slot] ?? 0);
  if (remotePlayer.tag) {
    setTagText(remotePlayer.slot, remotePlayer.tag);
  }
  if (player[remotePlayer.slot]?.phys && remotePlayer.position) {
    player[remotePlayer.slot].phys.pos = remotePlayer.position;
  }
}
function sendPlayerStatus(slot) {
  if (!HOST_GAME_ID || slot < 0 || slot > 3) {
    return;
  }
  getClient().send({
    type: 'player_status',
    roomId: HOST_GAME_ID,
    player: runtimePlayerState(slot)
  });
}
function runtimePlayerState(slot) {
  const runtimePlayer = player[slot];
  const phys = runtimePlayer?.phys ?? {};
  return {
    slot,
    kind: playerType[slot] === 1 ? 'cpu' : playerType[slot] === 2 ? 'network' : 'human',
    character: characterSelections[slot] ?? 0,
    tag: tagText[slot] ?? '',
    palette: 0,
    stocks: runtimePlayer?.stocks ?? 4,
    percent: runtimePlayer?.percent ?? 0,
    position: toPoint(phys.pos),
    velocity: toPoint(phys.cVel),
    knockbackVelocity: toPoint(phys.kVel),
    face: phys.face === -1 ? -1 : 1,
    grounded: Boolean(phys.grounded),
    actionState: {
      name: runtimePlayer?.actionState ?? 'WAIT',
      frame: runtimePlayer?.timer ?? 0,
      cancellable: false,
      grounded: Boolean(phys.grounded)
    }
  };
}
function toPoint(value) {
  if (!value) {
    return {
      x: 0,
      y: 0
    };
  }
  if (Array.isArray(value)) {
    return {
      x: Number(value[0] ?? 0),
      y: Number(value[1] ?? 0)
    };
  }
  return {
    x: Number(value.x ?? 0),
    y: Number(value.y ?? 0)
  };
}
function joinRoom(roomId) {
  meHost = false;
  inServerMode = true;
  getClient().send({
    type: 'join_room',
    roomId
  });
}
function spectateRoom(roomId) {
  meHost = false;
  inServerMode = true;
  getClient().send({
    type: 'spectate_room',
    roomId
  });
}
function bindHeaderControls() {
  $('#america').on('click', () => setPickedServer('america'));
  $('#europe').on('click', () => setPickedServer('europe'));
  $('#localGame').on('click', () => setPickedServer('lan'));
  $('#lanIP').on('click', () => {
    const hostIP = prompt("Host's IP ADDRESS (enter nothing or localhost to be host):");
    localStorage.setItem('lastLANIP', hostIP || 'localhost');
    $('#lanIP').attr('value', localStorage.getItem('lastLANIP'));
    setPickedServer('lan');
  });
  $('#joinServer').on('click', () => {
    const roomId = prompt("Host's room code:");
    if (roomId) {
      joinRoom(roomId);
    }
  });
  $('#spectate').on('click', () => {
    const roomId = prompt("Host's room code:");
    if (roomId) {
      spectateRoom(roomId);
    }
  });
  const picked = localStorage.getItem('pickedServer') || 'america';
  setPickedServer(picked);
  $('#lanIP').attr('value', localStorage.getItem('lastLANIP') || 'localhost');
}
function setPickedServer(server) {
  localStorage.setItem('pickedServer', server);
  $('#america').attr('checked', server === 'america');
  $('#europe').attr('checked', server === 'europe');
  $('#localGame').attr('checked', server === 'lan');
  client = null;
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
function updateConnectionChip(color) {
  $('#connstatus').css('background-color', color);
}
function hideTagEditors() {
  for (let i = 0; i < 5; i++) {
    $(`#pTagEdit${i}`).hide().blur();
  }
  document.getSelection()?.removeAllRanges();
}
