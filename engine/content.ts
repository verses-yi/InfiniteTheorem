export type Producer = 'constant' | 'linear' | 'quadratic' | 'factor' | 'exponent';
export type Discovery = 'linearDiscovery' | 'quadraticDiscovery' | 'distribution' | 'exponentiation';
export type Amplification = 'constantAmplification' | 'linearAmplification' | 'quadraticAmplification';
export type Doubling = 'constantDoubling' | 'linearDoubling' | 'quadraticDoubling';
export type Efficiency = 'constantEfficiency' | 'linearEfficiency' | 'quadraticEfficiency' | 'factorEfficiency' | 'exponentEfficiency';
export type Upgrade = Amplification | Doubling | Efficiency;
export type ConfigurationId = 'original' | 'initial-playtest' | 'smooth-active' | 'active-idle' | 'strategic';

type ProducerSpec = {name:string;baseCost:number;growth:number;contribution:number};
type DiscoverySpec = {name:string;cost:number;description:string;prerequisite:Discovery|null;producer:Producer};
type AmplificationSpec = {name:string;baseCost:number;growth:number;producer:Producer;multiplier:number;prerequisite?:Amplification};
type EfficiencySpec = {name:string;baseCost:number;growth:number;discount:number;limit:number;producer:Producer};
export const GAME_VERSION='v0.02 — Proof' as const;
export type EconomyConfiguration = {
  gameVersion:typeof GAME_VERSION; id:ConfigurationId; label:string; legacyUpgrades:boolean;
  producers:Record<Producer,ProducerSpec>; discoveries:Record<Discovery,DiscoverySpec>;
  amplification:Record<Amplification,AmplificationSpec>; doubling:Record<Doubling,{name:string;cost:number;producer:Producer;multiplier:number;prerequisite:Amplification}>;
  efficiency:Record<Efficiency,EfficiencySpec>; exponent:{start:number;ceiling:number;groupSize:number;firstIncrease:number;decay:number};
  prestige:{cost:number;reward:number}; offlineCapMs:number;
};

const producerBase:Record<Producer,ProducerSpec> = {
  constant:{name:'Constant',baseCost:5,growth:1.18,contribution:1},
  linear:{name:'Linear',baseCost:180,growth:1.25,contribution:10},
  quadratic:{name:'Quadratic',baseCost:6_500,growth:1.32,contribution:100},
  factor:{name:'Factor',baseCost:200_000,growth:4,contribution:1},
  exponent:{name:'Exponent',baseCost:500_000,growth:2.5,contribution:1},
};
const discoveryBase:Record<Discovery,DiscoverySpec> = {
  linearDiscovery:{name:'Linear Discovery',cost:250,description:'Unlock the Linear producer.',prerequisite:null,producer:'linear'},
  quadraticDiscovery:{name:'Quadratic Discovery',cost:15_000,description:'Unlock the Quadratic producer.',prerequisite:'linearDiscovery',producer:'quadratic'},
  distribution:{name:'Distribution',cost:350_000,description:'Unlock the Factor producer.',prerequisite:'quadraticDiscovery',producer:'factor'},
  exponentiation:{name:'Exponentiation',cost:500_000,description:'Unlock the Exponent producer.',prerequisite:'distribution',producer:'exponent'},
};
const amplifier=(name:string,baseCost:number,growth:number,producer:Producer,multiplier:number,prerequisite?:Amplification):AmplificationSpec=>({name,baseCost,growth,producer,multiplier,...(prerequisite?{prerequisite}:{})});
const efficiency=(baseCosts:Record<Efficiency,number>,discount:number,growth=1,limit=1):Record<Efficiency,EfficiencySpec>=>({
  constantEfficiency:{name:'Constant Efficiency',baseCost:baseCosts.constantEfficiency,growth,discount,limit,producer:'constant'},
  linearEfficiency:{name:'Linear Efficiency',baseCost:baseCosts.linearEfficiency,growth,discount,limit,producer:'linear'},
  quadraticEfficiency:{name:'Quadratic Efficiency',baseCost:baseCosts.quadraticEfficiency,growth,discount,limit,producer:'quadratic'},
  factorEfficiency:{name:'Factor Efficiency',baseCost:baseCosts.factorEfficiency,growth,discount,limit,producer:'factor'},
  exponentEfficiency:{name:'Exponent Efficiency',baseCost:baseCosts.exponentEfficiency,growth,discount,limit,producer:'exponent'},
});
const doubling:EconomyConfiguration['doubling']={
  constantDoubling:{name:'Constant Doubling',cost:500,producer:'constant',multiplier:2,prerequisite:'constantAmplification'},
  linearDoubling:{name:'Linear Doubling',cost:10_000,producer:'linear',multiplier:2,prerequisite:'linearAmplification'},
  quadraticDoubling:{name:'Quadratic Doubling',cost:250_000,producer:'quadratic',multiplier:2,prerequisite:'quadraticAmplification'},
};
const profile=(id:ConfigurationId,label:string,options:Partial<Pick<EconomyConfiguration,'producers'|'discoveries'|'amplification'|'efficiency'|'legacyUpgrades'>>={}):EconomyConfiguration=>({
  gameVersion:GAME_VERSION,id,label,legacyUpgrades:options.legacyUpgrades??false,
  producers:options.producers??producerBase,
  discoveries:options.discoveries??discoveryBase,
  amplification:options.amplification??{
    constantAmplification:amplifier('Constant Amplification',50,2.5,'constant',1.5),
    linearAmplification:amplifier('Linear Amplification',1_000,2.5,'linear',1.5),
    quadraticAmplification:amplifier('Quadratic Amplification',25_000,2.5,'quadratic',1.5),
  },
  doubling,
  efficiency:options.efficiency??efficiency({constantEfficiency:150,linearEfficiency:2_500,quadraticEfficiency:50_000,factorEfficiency:500_000,exponentEfficiency:1_000_000},.25),
  exponent:{start:1,ceiling:2,groupSize:5,firstIncrease:.1,decay:.5},
  prestige:{cost:25_000_000,reward:1},offlineCapMs:86_400_000,
});

const originalAmplification:Record<Amplification,AmplificationSpec>={
  constantAmplification:amplifier('Constant Amplification',50,2,'constant',1.5),
  linearAmplification:amplifier('Linear Amplification',1_000,2,'linear',1.5),
  quadraticAmplification:amplifier('Quadratic Amplification',25_000,2,'quadratic',1.5),
};
const initialAmplification:Record<Amplification,AmplificationSpec>={
  constantAmplification:amplifier('Constant Amplification',50,2.5,'constant',1.5),
  linearAmplification:amplifier('Linear Amplification',1_000,2.5,'linear',1.5),
  quadraticAmplification:amplifier('Quadratic Amplification',25_000,2.5,'quadratic',1.5),
};

export const economyConfigs:Record<ConfigurationId,EconomyConfiguration>={
  original:profile('original','Original economy',{legacyUpgrades:true,amplification:originalAmplification,efficiency:efficiency({constantEfficiency:150,linearEfficiency:2_500,quadraticEfficiency:50_000,factorEfficiency:500_000,exponentEfficiency:1_000_000},.1,2,5)}),
  'initial-playtest':profile('initial-playtest','Initial rebalance · human playtest',{amplification:initialAmplification}),
  'smooth-active':profile('smooth-active','Smooth active · simulation candidate',{
    producers:{constant:{...producerBase.constant,growth:1.14},linear:{...producerBase.linear,growth:1.19},quadratic:{...producerBase.quadratic,growth:1.24},factor:{...producerBase.factor,growth:3},exponent:{...producerBase.exponent,growth:2.2}},
    discoveries:{...discoveryBase,linearDiscovery:{...discoveryBase.linearDiscovery,cost:180},quadraticDiscovery:{...discoveryBase.quadraticDiscovery,cost:10_000},distribution:{...discoveryBase.distribution,cost:220_000},exponentiation:{...discoveryBase.exponentiation,cost:300_000}},
    amplification:{constantAmplification:amplifier('Constant Amplification',40,2,'constant',1.5),linearAmplification:amplifier('Linear Amplification',750,2,'linear',1.5),quadraticAmplification:amplifier('Quadratic Amplification',18_000,2,'quadratic',1.5)},
    efficiency:efficiency({constantEfficiency:125,linearEfficiency:1_800,quadraticEfficiency:35_000,factorEfficiency:350_000,exponentEfficiency:700_000},.3),
  }),
  'active-idle':profile('active-idle','Active + semi-idle · simulation candidate',{
    producers:{constant:{...producerBase.constant,growth:1.15},linear:{...producerBase.linear,growth:1.21},quadratic:{...producerBase.quadratic,growth:1.27},factor:{...producerBase.factor,growth:3.2},exponent:{...producerBase.exponent,growth:2.25}},
    discoveries:{...discoveryBase,linearDiscovery:{...discoveryBase.linearDiscovery,cost:200},quadraticDiscovery:{...discoveryBase.quadraticDiscovery,cost:12_000},distribution:{...discoveryBase.distribution,cost:260_000},exponentiation:{...discoveryBase.exponentiation,cost:360_000}},
    amplification:{constantAmplification:amplifier('Constant Amplification',45,2.15,'constant',1.45),linearAmplification:amplifier('Linear Amplification',850,2.15,'linear',1.45),quadraticAmplification:amplifier('Quadratic Amplification',20_000,2.15,'quadratic',1.45)},
    efficiency:efficiency({constantEfficiency:140,linearEfficiency:2_100,quadraticEfficiency:42_000,factorEfficiency:425_000,exponentEfficiency:850_000},.25),
  }),
  strategic:profile('strategic','Strategic choices · simulation candidate',{
    producers:{constant:{...producerBase.constant,growth:1.16},linear:{...producerBase.linear,growth:1.23},quadratic:{...producerBase.quadratic,growth:1.29},factor:{...producerBase.factor,growth:3.5},exponent:{...producerBase.exponent,growth:2.35}},
    discoveries:{...discoveryBase,linearDiscovery:{...discoveryBase.linearDiscovery,cost:225},quadraticDiscovery:{...discoveryBase.quadraticDiscovery,cost:13_000},distribution:{...discoveryBase.distribution,cost:300_000},exponentiation:{...discoveryBase.exponentiation,cost:420_000}},
    amplification:{constantAmplification:amplifier('Constant Amplification',50,2.7,'constant',1.6),linearAmplification:amplifier('Linear Amplification',1_000,2.7,'linear',1.6),quadraticAmplification:amplifier('Quadratic Amplification',25_000,2.7,'quadratic',1.6)},
    efficiency:efficiency({constantEfficiency:150,linearEfficiency:2_500,quadraticEfficiency:50_000,factorEfficiency:500_000,exponentEfficiency:1_000_000},.25),
  }),
};
export let config:EconomyConfiguration=economyConfigs['initial-playtest'];
export function selectConfiguration(id:ConfigurationId){config=economyConfigs[id];return config;}
export function activateConfiguration(value:EconomyConfiguration){config=value;return config;}

export const producerIds:Producer[]=['constant','linear','quadratic','factor','exponent'];
export const discoveryIds:Discovery[]=['linearDiscovery','quadraticDiscovery','distribution','exponentiation'];
export const amplificationIds:Amplification[]=['constantAmplification','linearAmplification','quadraticAmplification'];
export const doublingIds:Doubling[]=['constantDoubling','linearDoubling','quadraticDoubling'];
export const efficiencyIds:Efficiency[]=['constantEfficiency','linearEfficiency','quadraticEfficiency','factorEfficiency','exponentEfficiency'];
export const upgradeIds:Upgrade[]=[...amplificationIds,...doublingIds,...efficiencyIds];
