// The web loading screen and the Unity lobby share the same JPEG download.
mergeInto(LibraryManager.library, {
  JingshiCoverSize: function () { return Module.canvas.coverBytes.length; },
  JingshiReadCover: function (buffer) {
    HEAPU8.set(Module.canvas.coverBytes, buffer);
    delete Module.canvas.coverBytes;
  }
});
