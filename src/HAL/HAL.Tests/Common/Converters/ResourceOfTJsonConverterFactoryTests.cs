using HAL.Common;
using HAL.Common.Converters;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System.Text.Json;
using System.Text.Json.Serialization.Metadata;
using System.Threading.Tasks;

namespace HAL.Tests.Common.Converters;

[TestClass]
public class ResourceOfTJsonConverterFactoryTests
{
    [TestMethod]
    public async Task GetTypeInfo_should_be_thread_safe()
    {
        // Arrange
        var factory = new ResourceOfTJsonConverterFactory();
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        var type = typeof(Resource<JsonSerializerOptions>);
        var tcs = new TaskCompletionSource<bool>();

        var tasks = new Task<JsonTypeInfo?>[100];
        for (var i = 0; i < tasks.Length; i++)
        {
            tasks[i] = Task.Run(async () =>
            {
                await tcs.Task; // Wait until all tasks are ready
                return factory.GetTypeInfo(type, options);
            }, TestContext.CancellationToken);
        }

        // Act
        tcs.SetResult(true); // Release all tasks
        var results = await Task.WhenAll(tasks);

        // Assert
        foreach (var typeInfo in results)
            Assert.IsNotNull(typeInfo);
    }

    public TestContext TestContext { get; set; }
}
