using System;
using System.IO;
class Unit{public static void Main(){File.WriteAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"ran.txt"),"ok");}}
