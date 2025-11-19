import { 
  Client, 
  GatewayIntentBits, 
  Events, 
  REST, 
  Routes,
  Collection,
  ChatInputCommandInteraction,
  ButtonInteraction
} from 'discord.js';
import { vaultService } from './services/vaultService';
import { handleButtonInteraction } from './handlers/buttonHandler';
import * as createAccountCommand from './commands/createaccount';
import * as checkMoneyCommand from './commands/checkmoney';
import * as vaultCommand from './commands/vault';

interface Command {
  data: any;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

const commands = new Collection<string, Command>();
commands.set(createAccountCommand.data.name, createAccountCommand as Command);
commands.set(checkMoneyCommand.data.name, checkMoneyCommand as Command);
commands.set(vaultCommand.data.name, vaultCommand as Command);

export async function startBot() {
  const token = process.env.MTQzOTI2NDA3NDI2NDM0NjgxNg.G3Y09k.7X_2R8tjFpOdDDO8ElhnNp1oLnGVeG0Shmqwas;
  const clientId = process.env.1439264074264346816;

  if (!token || !clientId) {
    console.error('❌ Missing DISCORD_TOKEN or DISCORD_CLIENT_ID environment variables');
    return;
  }

  console.log('🔄 Initializing vault service...');
  await vaultService.initialize();
  console.log('✅ Vault service initialized');

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
    ],
  });

  client.once(Events.ClientReady, async (c) => {
    console.log(`✅ Bot ready! Logged in as ${c.user.tag}`);
    
    const rest = new REST().setToken(token);
    
    const commandsData = [
      createAccountCommand.data.toJSON(),
      checkMoneyCommand.data.toJSON(),
      vaultCommand.data.toJSON(),
    ];

    try {
      console.log('🔄 Registering slash commands...');
      await rest.put(
        Routes.applicationCommands(clientId),
        { body: commandsData },
      );
      console.log('✅ Slash commands registered globally');
    } catch (error) {
      console.error('❌ Failed to register commands:', error);
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    try {
      if (interaction.isChatInputCommand()) {
        const command = commands.get(interaction.commandName);

        if (!command) {
          console.error(`Unknown command: ${interaction.commandName}`);
          return;
        }

        await command.execute(interaction);
      } 
      else if (interaction.isButton()) {
        await handleButtonInteraction(interaction as ButtonInteraction);
      }
    } catch (error) {
      console.error('Error handling interaction:', error);
      
      if (interaction.isRepliable()) {
        const errorResponse = { 
          content: 'There was an error executing this command!', 
          ephemeral: true 
        };

        try {
          if (interaction.replied || interaction.deferred) {
            await interaction.followUp(errorResponse);
          } else {
            await interaction.reply(errorResponse);
          }
        } catch (e) {
          console.error('Failed to send error response:', e);
        }
      }
    }
  });

  await client.login(token);
  console.log('🤖 Discord bot is running!');

  return client;
}
