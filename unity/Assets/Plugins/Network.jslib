// Strings returned by JingshiNext are owned and freed by IL2CPP string marshalling.
mergeInto(LibraryManager.library, {
  JingshiRoom: function (command) {
    var session = Module.canvas.raidSession;
    if (session) session.room(UTF8ToString(command));
  },
  JingshiSend: function (message) {
    var session = Module.canvas.raidSession;
    return session && session.send(UTF8ToString(message)) ? 1 : 0;
  },
  JingshiNext: function () {
    var session = Module.canvas.raidSession;
    var message = session ? session.next() : null;
    if (message === null) return 0;
    var size = lengthBytesUTF8(message) + 1;
    var pointer = _malloc(size);
    stringToUTF8(message, pointer, size);
    return pointer;
  }
});
