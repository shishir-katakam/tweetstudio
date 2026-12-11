import {ArrayBufferTarget, Muxer} from "./vendor/mp4-muxer.js";
import {durationFor, render} from "./render.js?v=placements1";
import {openAttachment, releaseAttachment} from "./media.js";

const fps = 24;
const codecs = [
  {codec:"avc1.420033", track:"avc"},
  {codec:"vp09.00.51.08", track:"vp9"},
];

async function seek(element, time, signal) {
  const at = time % element.duration;
  if (!Number.isFinite(at) || Math.abs(element.currentTime - at) < 0.001) return;
  await new Promise((resolve, reject) => {
    const done = error => {
      clearTimeout(timer);
      element.removeEventListener("seeked", loaded);
      element.removeEventListener("error", failed);
      signal.removeEventListener("abort", canceled);
      if (error) reject(error); else resolve();
    };
    const loaded = () => done();
    const failed = () => done(Error("The video frame could not be read."));
    const canceled = () => done(signal.reason);
    const timer = setTimeout(failed, 8000);
    element.addEventListener("seeked", loaded, {once:true});
    element.addEventListener("error", failed, {once:true});
    signal.addEventListener("abort", canceled, {once:true});
    if (signal.aborted) canceled();
    else element.currentTime = at;
  });
}

async function encode(canvas, state, plan, output, config, track, signal, progress, limit) {
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({target, video:{codec:track, width:output[0], height:output[1]}, fastStart:"in-memory"});
  let failure, packets = 0, bytes = 0;
  const encoder = new VideoEncoder({
    output(chunk, metadata) {
      if (failure) return;
      try {
        bytes += chunk.byteLength;
        if (bytes > limit) throw new RangeError("This reel exceeds 200 MB. Shorten it or reduce export quality.");
        muxer.addVideoChunk(chunk, metadata);
        packets++;
      } catch (error) { failure = error; }
    },
    error(error) { failure = error; },
  });
  const close = () => { if (encoder.state !== "closed") encoder.close(); };
  signal.addEventListener("abort", close, {once:true});
  try {
    signal.throwIfAborted();
    encoder.configure(config);
    let start = 0;
    for (let i = 0; i < plan.pages.length; i++) {
      const seconds = durationFor(state, plan.metrics[i].key);
      const length = Math.round(seconds * 1000000), count = Math.ceil(seconds * fps);
      progress("Encoding slide " + (i + 1) + " of " + plan.pages.length + "…");
      for (let k = 0; k < count; k++) {
        signal.throwIfAborted();
        if (failure) throw failure;
        const age = Math.round(k * length / count);
        const duration = Math.round((k + 1) * length / count) - age;
        if (state.attachment?.type === "video") await seek(state.attachment.element, (start + age) / 1000000, signal);
        render(canvas, state, plan, i, 1, output, false, age / 1000000);
        const frame = new VideoFrame(canvas, {timestamp:start + age, duration, alpha:"discard"});
        try { encoder.encode(frame, {keyFrame:k % (2 * fps) === 0}); }
        finally { frame.close(); }
        // Bound native encoder surfaces on memory-constrained devices.
        if (encoder.encodeQueueSize >= 2) await encoder.flush();
      }
      start += length;
    }
    await encoder.flush();
    signal.throwIfAborted();
    if (failure) throw failure;
    if (!packets) throw Error("No video frames were encoded.");
    muxer.finalize();
    return new Blob([target.buffer], {type:"video/mp4"});
  } finally {
    signal.removeEventListener("abort", close);
    close();
  }
}

export async function frameEncodedReel(canvas, state, plan, output, signal, progress, limit) {
  if (typeof VideoEncoder !== "function" || typeof VideoFrame !== "function") return null;
  let asset;
  try {
    if (state.attachment?.type === "video") {
      asset = await openAttachment(state.attachment.file, signal);
      state = {...state, attachment:asset};
    }
    for (const {codec,track} of codecs) {
      signal.throwIfAborted();
      const config = {codec, width:output[0], height:output[1], framerate:fps,
        bitrate:Math.max(4000000, output[0] * output[1] * 2), latencyMode:"realtime"};
      if (track === "avc") config.avc = {format:"avc"};
      try {
        if (!(await VideoEncoder.isConfigSupported(config)).supported) continue;
        return await encode(canvas, state, plan, output, config, track, signal, progress, limit);
      } catch (error) {
        signal.throwIfAborted();
        if (error instanceof RangeError) throw error;
        // A supported configuration can still fail to allocate an encoder.
      }
    }
    return null;
  } finally { releaseAttachment(asset); }
}
